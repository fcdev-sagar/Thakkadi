import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import { rootCertificates } from 'node:tls';
import { fileURLToPath } from 'node:url';

/**
 * igr.karnataka.gov.in and dpal.karnataka.gov.in send the wrong intermediate certificate,
 * so Node cannot build the chain. We add the missing GlobalSign intermediate for those hosts only.
 * Certificate checks stay on everywhere, and nothing is trusted that GlobalSign did not issue.
 */
const GLOBALSIGN_INTERMEDIATE = readFileSync(
  fileURLToPath(new URL('./certs/globalsign-gcc-r46-ov-tls-ca-2025.pem', import.meta.url)),
  'utf8',
);

export function caFor(hostname: string): string[] | undefined {
  return hostname.endsWith('.karnataka.gov.in') ? [...rootCertificates, GLOBALSIGN_INTERMEDIATE] : undefined;
}

export function fetchBytes(url: string, redirects = 5, timeoutMs = 60_000): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const req = request(
      target,
      { method: 'GET', ca: caFor(target.hostname), headers: { 'user-agent': 'thakkadi-source-watch (+https://thakkadi.in)', accept: '*/*' }, timeout: timeoutMs },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (redirects === 0) return reject(new Error('too many redirects'));
          return resolve(fetchBytes(new URL(res.headers.location, target).toString(), redirects - 1, timeoutMs));
        }
        if (status !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${status}`));
        }
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      },
    );
    req.on('timeout', () => req.destroy(new Error('timed out')));
    req.on('error', (error: Error & { code?: string }) => reject(new Error(error.code ? `${error.code}: ${error.message}` : error.message)));
    req.end();
  });
}
