const { chromium } = require('playwright');
const fs = require('fs');
const fixtures = require(require('path').join(__dirname, 'fixtures.json'));
const repo = require('path').resolve(__dirname, '..');
const css = ['doordash.css', 'instacart.css', 'MembershipSavingsBanner.css']
  .map((f) => fs.readFileSync(`${repo}/${f}`, 'utf8')).join('\n');
const WIDTHS = [320, 360, 390];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const results = [];
  for (const W of WIDTHS) {
    const page = await browser.newPage({ viewport: { width: W, height: 900 } });
    const body = fixtures.map((f) => `<div class="wrap" data-id="${f.id}" style="width:100%">${f.html}</div>`).join('\n');
    await page.setContent(`<!doctype html><html><head><style>body{margin:0;padding:8px;font-family:Arial,sans-serif}${css}</style></head><body>${body}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const rows = await page.evaluate(() => {
      const pick = (el, sel) => {
        const n = el.querySelector(sel);
        if (!n) return null;
        const cs = getComputedStyle(n);
        const sec = el.querySelector('.membership-savings-banner');
        const bg = sel.includes('cta') ? getComputedStyle(n).backgroundColor : getComputedStyle(sec).backgroundColor;
        const r = n.getBoundingClientRect();
        return { text: n.textContent.trim(), fontSize: parseFloat(cs.fontSize), fontWeight: cs.fontWeight, color: cs.color, bg, h: r.height, w: r.width, lines: Math.round(r.height / parseFloat(cs.lineHeight || cs.fontSize)) };
      };
      return [...document.querySelectorAll('.wrap')].map((wrap) => {
        const sec = wrap.querySelector('.membership-savings-banner');
        const sr = sec.getBoundingClientRect();
        const rowInfo = [...sec.querySelectorAll('.membership-savings-banner__row')].map((row) => {
          const rr = row.getBoundingClientRect();
          const kids = [...row.children].map((c) => c.getBoundingClientRect());
          return { rowW: rr.width, rowH: rr.height, overflow: row.scrollWidth > row.clientWidth + 1, kidsInside: kids.every((k) => k.right <= rr.right + 1), label: row.children[0].textContent, value: row.children[1].textContent.trim(), valueHeight: row.children[1].getBoundingClientRect().height };
        });
        return {
          id: wrap.dataset.id,
          sectionW: sr.width, viewportW: window.innerWidth,
          sectionOverflow: sec.scrollWidth > sec.clientWidth + 1,
          tag: pick(wrap, '.membership-savings-banner__tag'),
          headline: pick(wrap, '.membership-savings-banner__headline'),
          body: pick(wrap, '.membership-savings-banner__body'),
          label: pick(wrap, '.membership-savings-banner__label'),
          original: pick(wrap, '.membership-savings-banner__original'),
          newPrice: pick(wrap, '.membership-savings-banner__new'),
          note: pick(wrap, '.membership-savings-banner__note'),
          cta: pick(wrap, '.membership-savings-banner__cta'),
          rows: rowInfo,
        };
      });
    });
    for (const r of rows) results.push({ width: W, ...r });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(require('path').join(__dirname, 'measured.json'), JSON.stringify(results, null, 1));
  console.log('measured', results.length, 'banner-width combinations');
})().catch((e) => { console.error(e); process.exit(1); });
