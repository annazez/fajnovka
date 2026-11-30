/**
 * Prints a page to a PDF in Firefox, as Ctrl+P does.
 * Playwright prints only in Chromium, and Firefox makes the pages of a document in its own way: the first print form
 * had an empty page after each slide in Firefox only. So this file starts a second Firefox and speaks Marionette to
 * it, the remote protocol of Firefox. A message is a JSON text with its length before it: `<length>:<JSON>`.
 */
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createConnection, createServer, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { firefox } from '@playwright/test';

export interface FirefoxPrint {
  /** The paper in centimetres. The print dialog takes it from the `@page` rule of the document. */
  width: number;
  height: number;
  /** A JavaScript expression that is true when the page is ready for a print. */
  ready: string;
}

const START_TIME = 30_000;
const CENTIMETRES_IN_INCH = 2.54;
export const centimetres = (inches: number): number => inches * CENTIMETRES_IN_INCH;

async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (address === null || typeof address === 'string') throw new Error('The system gave no free port.');
  return address.port;
}

async function connect(port: number): Promise<Socket> {
  const end = Date.now() + START_TIME;
  for (;;) {
    try {
      return await new Promise<Socket>((resolve, reject) => {
        const socket = createConnection({ port, host: '127.0.0.1' });
        socket.once('connect', () => {
          resolve(socket);
        });
        socket.once('error', reject);
      });
    } catch (error) {
      if (Date.now() > end) throw new Error('Firefox did not open its remote port.', { cause: error });
      await wait(250);
    }
  }
}

/** One conversation with Firefox: a command goes out, and the next message is its answer. */
class Marionette {
  #data = Buffer.alloc(0);
  #messages: unknown[] = [];
  #waiting: (() => void) | undefined;
  #commands = 0;
  readonly #socket: Socket;

  constructor(socket: Socket) {
    this.#socket = socket;
    socket.on('data', (chunk: Buffer) => {
      this.#data = Buffer.concat([this.#data, chunk]);
      for (;;) {
        const colon = this.#data.indexOf(':');
        const length = colon > 0 ? Number(this.#data.subarray(0, colon).toString()) : Number.NaN;
        if (Number.isNaN(length) || this.#data.length < colon + 1 + length) break;
        this.#messages.push(JSON.parse(this.#data.subarray(colon + 1, colon + 1 + length).toString()));
        this.#data = this.#data.subarray(colon + 1 + length);
      }
      this.#waiting?.();
    });
  }

  async next(): Promise<unknown> {
    while (this.#messages.length === 0) {
      await new Promise<void>((resolve) => {
        this.#waiting = resolve;
      });
    }
    return this.#messages.shift();
  }

  /** Sends a command and gives the value of its answer. */
  async send(name: string, parameters: object): Promise<unknown> {
    this.#commands += 1;
    const message = JSON.stringify([0, this.#commands, name, parameters]);
    this.#socket.write(`${Buffer.byteLength(message)}:${message}`);
    const answer = await this.next();
    if (!Array.isArray(answer)) throw new Error(`${name}: Firefox gave no answer.`);
    const [, , error, result] = answer as unknown[];
    if (error) throw new Error(`${name}: ${JSON.stringify(error)}`);
    return typeof result === 'object' && result !== null && 'value' in result ? result.value : result;
  }
}

/** The PDF that Firefox makes of the page at `url`, with the settings of its print dialog. */
export async function printInFirefox(url: string, { width, height, ready }: FirefoxPrint): Promise<Uint8Array> {
  const profile = await mkdtemp(join(tmpdir(), 'firefox-print-'));
  const port = await freePort();
  await writeFile(join(profile, 'user.js'), `user_pref("marionette.port", ${port});\n`);
  const browser = spawn(
    firefox.executablePath(),
    ['-headless', '-marionette', '-no-remote', '-profile', profile, 'about:blank'],
    { stdio: 'ignore' },
  );

  try {
    const socket = await connect(port);
    const session = new Marionette(socket);
    // Firefox says hello first.
    await session.next();
    await session.send('WebDriver:NewSession', {});
    await session.send('WebDriver:Navigate', { url });
    const end = Date.now() + START_TIME;
    while ((await session.send('WebDriver:ExecuteScript', { script: `return ${ready};`, args: [] })) !== true) {
      if (Date.now() > end) throw new Error('The page was not ready for a print.');
      await wait(100);
    }
    // The dialog of Firefox prints no backgrounds and fits the page to the width of the paper, unless a person changes it.
    const pdf = await session.send('WebDriver:Print', {
      page: { width, height },
      margin: { top: 0, bottom: 0, left: 0, right: 0 },
      background: false,
      shrinkToFit: true,
      scale: 1,
    });
    socket.destroy();
    if (typeof pdf !== 'string') throw new Error('Firefox gave no PDF.');
    return new Uint8Array(Buffer.from(pdf, 'base64'));
  } finally {
    browser.kill();
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}
