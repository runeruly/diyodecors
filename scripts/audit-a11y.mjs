import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import axe from 'axe-core';
import puppeteer from 'puppeteer-core';

const rootDir = path.resolve('.');
const jsonOutput = process.argv.includes('--json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = process.platform === 'win32'
    ? [
        path.join(process.env.ProgramFiles || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env['ProgramFiles(x86)'] || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.LocalAppData || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        path.join(process.env.ProgramFiles || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
        path.join(process.env['ProgramFiles(x86)'] || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      ]
    : process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
        ]
      : [
          '/usr/bin/google-chrome',
          '/usr/bin/google-chrome-stable',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
          '/usr/bin/microsoft-edge',
        ];

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not find Chrome/Edge/Chromium executable. Set CHROME_PATH environment variable.');
}

function startStaticServer(dir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(dir, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function runAudit() {
  const htmlFiles = fs
    .readdirSync(rootDir)
    .filter((f) => f.endsWith('.html'))
    .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));

  if (htmlFiles.length === 0) {
    console.error('No HTML files found in project root. Run `npm run build` first.');
    process.exit(1);
  }

  const executablePath = findBrowserExecutable();
  const { server, port } = await startStaticServer(rootDir);
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const report = [];
  let totalViolations = 0;
  let totalNodes = 0;

  try {
    const page = await browser.newPage();
    await page.setBypassCSP(true);
    await page.setViewport({ width: 1440, height: 900 });

    for (const file of htmlFiles) {
      const url = `http://127.0.0.1:${port}/${file}`;
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // Trigger scroll-reveal elements so axe tests their final visible state
      await page.evaluate(async () => {
        document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale, .curtain-reveal').forEach((el) => {
          el.classList.add('revealed');
          el.style.transition = 'none';
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      });

      await page.addScriptTag({ content: axe.source });

      const results = await page.evaluate(async () => {
        return await window.axe.run(document, {
          runOnly: {
            type: 'tag',
            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
          },
        });
      });

      const violations = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        help: v.help,
        helpUrl: v.helpUrl,
        tags: v.tags,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          html: n.html,
          failureSummary: n.failureSummary,
        })),
      }));

      totalViolations += violations.length;
      totalNodes += violations.reduce((sum, v) => sum + v.nodes.length, 0);

      report.push({
        page: file,
        passes: results.passes.length,
        incomplete: results.incomplete.length,
        violations,
      });

      if (!jsonOutput) {
        const status = violations.length === 0 ? 'PASS' : `FAIL (${violations.length} rule(s), ${violations.reduce((s, v) => s + v.nodes.length, 0)} element(s))`;
        console.log(`[${status}] ${file}`);
        for (const v of violations) {
          console.log(`  - [${(v.impact || 'unknown').toUpperCase()}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
          for (const n of v.nodes.slice(0, 5)) {
            console.log(`      Selector: ${n.target.join(' ')}`);
            console.log(`      HTML: ${n.html.replace(/\s+/g, ' ').slice(0, 140)}`);
            if (n.failureSummary) {
              console.log(`      Summary: ${n.failureSummary.replace(/\s+/g, ' ').slice(0, 180)}`);
            }
          }
          if (v.nodes.length > 5) {
            console.log(`      ... and ${v.nodes.length - 5} more node(s)`);
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (jsonOutput) {
    console.log(JSON.stringify({ pagesAudited: report.length, totalViolations, totalNodes, report }, null, 2));
  } else {
    console.log(`\nAxe-core audit complete: ${report.length} pages audited, ${totalViolations} violation rule instance(s) across ${totalNodes} element(s).`);
  }

  if (totalViolations > 0) {
    process.exit(1);
  }
}

runAudit().catch((err) => {
  console.error('Axe-core audit failed:', err);
  process.exit(1);
});
