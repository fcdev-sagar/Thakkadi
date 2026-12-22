/**
 * Writes the printable tables to public/downloads/.
 * Needs a running production server of this worktree: npx next start -p 3111
 *   CONVERTER_BASE_URL=http://127.0.0.1:3111 node scripts/converter/make-pdfs.cjs
 */
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const { chromium } = require(path.join(__dirname, '../visual-review/node_modules/playwright'));

const BASE = process.env.CONVERTER_BASE_URL || 'http://127.0.0.1:3111';
const OUT = path.join(__dirname, '../../public/downloads');
const PAIRS = ['ipc-to-bns', 'crpc-to-bnss', 'iea-to-bsa'];
const IDS = { 'ipc-to-bns': 'ipc-bns', 'crpc-to-bnss': 'crpc-bnss', 'iea-to-bsa': 'iea-bsa' };

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'converter-pdf-'));
  const context = await chromium.launchPersistentContext(profile, {
    headless: true,
    args: ['--use-mock-keychain', '--password-store=basic'],
  });
  const page = await context.newPage();
  for (const slug of PAIRS) {
    await page.goto(`${BASE}/converter-print/${IDS[slug]}`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    await page.pdf({
      path: path.join(OUT, `${slug}-table.pdf`),
      format: 'A4',
      margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' },
      printBackground: false,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#555;">thakkadi.in/' + slug + ' - page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
    });
    console.log('wrote', slug);
  }
  await context.close();
  fs.rmSync(profile, { recursive: true, force: true });
})();
