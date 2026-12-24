// node tools/shoot.mjs <cartella> <desktop|mobile> [selettore:frazione[@click] ...]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [out, mode, ...pts] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext(mode === 'mobile' ? { viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true } : { viewport: { width: 1360, height: 768 } })).newPage(); const errs = [];
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|GroupMarker/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(process.env.URL || 'http://localhost:4173/'); await p.waitForSelector('html.ready', { timeout: 90000 }); await p.waitForTimeout(4500);
for (const [i, s] of pts.entries()) {
  const [pos, click] = s.split('@'), [sel, f = '0'] = pos.split(':');
  await p.evaluate(([sel, f]) => { const r = document.querySelector(sel).getBoundingClientRect(); scrollTo({ top: r.top + scrollY + f * Math.max(r.height - innerHeight, 0), behavior: 'instant' }); }, [sel, +f]);
  await p.waitForTimeout(2500); if (click) { await p.click(click); await p.waitForTimeout(4500); }
  await p.screenshot({ path: `${out}/${mode}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82, timeout: 90000 });
}
console.log(mode, 'larghezza', await p.evaluate(() => innerWidth), 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'errori', errs.slice(0, 6)); await b.close();
