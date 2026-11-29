/**
 * The QR code of slide 8: the address of the site as one path of dark squares.
 * The package `qr` makes the matrix of modules. Around the code is a quiet zone of four modules, as ISO/IEC 18004 asks.
 */
import encodeQR from 'qr';

/** The light space around the code, in modules. */
export const QUIET_ZONE = 4;

export interface QrCode {
  /** The width and the height of the code with its quiet zone, in modules. */
  size: number;
  /** The dark modules as one path for an SVG with the view box `0 0 size size`. Each row of modules is one run. */
  path: string;
}

export function qrCode(text: string): QrCode {
  const matrix = encodeQR(text, 'raw', { ecc: 'medium', border: QUIET_ZONE });
  const runs: string[] = [];
  for (const [y, row] of matrix.entries()) {
    let start = -1;
    for (const [x, dark] of [...row, false].entries()) {
      if (dark && start < 0) start = x;
      if (!dark && start >= 0) {
        runs.push(`M${start} ${y}h${x - start}v1h${start - x}z`);
        start = -1;
      }
    }
  }
  return { size: matrix.length, path: runs.join('') };
}
