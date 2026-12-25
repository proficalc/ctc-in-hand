/*! ctc-in-hand 1.0.0 | MIT License | CTC to monthly in-hand salary, India, FY 2026-27, new tax regime.
    No tracking, no cookies, no requests to other servers. */
(function (root) {
  'use strict';
  // Change these after a Union Budget. Everything else stays the same.
  const RULES = {
    year: 'FY 2026-27',
    slabs: [[400000, 0], [800000, 5], [1200000, 10], [1600000, 15], [2000000, 20], [2400000, 25], [Infinity, 30]],
    standardDeduction: 75000,
    rebateLimit: 1200000,                                   // no tax up to here, with marginal relief just above
    surcharge: [[20000000, 25], [10000000, 15], [5000000, 10]],
    cess: 4,
    pfRate: 12,
    pfCapYear: 36000                                        // 12% of Rs 25,000 a month
  };
  const slab = (x) => { let t = 0, lo = 0; for (const [hi, r] of RULES.slabs) { if (x > lo) t += (Math.min(x, hi) - lo) * r / 100; lo = hi; } return t; };
  function tax(income) {
    const x = Math.max(income, 0), rate = (y) => (RULES.surcharge.find(([lim]) => y > lim) || [0, 0])[1];
    let t = x <= RULES.rebateLimit ? 0 : Math.min(slab(x), x - RULES.rebateLimit);
    let all = t * (1 + rate(x) / 100);
    const hit = RULES.surcharge.find(([lim]) => x > lim);
    if (hit) all = Math.min(all, slab(hit[0]) * (1 + rate(hit[0]) / 100) + x - hit[0]);   // marginal relief on surcharge
    return all * (1 + RULES.cess / 100);
  }
  /** ctc: rupees a year. basicPct: basic pay as % of CTC. pf: 'cap' | 'full' | 'none'. pt: professional tax a year. */
  function calculate({ ctc, basicPct = 40, pf = 'cap', pt = 2400 }) {
    const full = ctc * basicPct / 100 * RULES.pfRate / 100;
    const p = pf === 'none' ? 0 : pf === 'cap' ? Math.min(full, RULES.pfCapYear) : full;
    const gross = ctc - p, t = tax(gross - RULES.standardDeduction);
    return { inHandMonth: (gross - p - pt - t) / 12, taxYear: t, pfMonth: p / 12, grossYear: gross };
  }
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const CSS = `:host{display:block;max-width:460px;--c:var(--ctc-color,#0b6e5f);font:16px/1.5 system-ui,sans-serif;color:#1c2733}
.b{border:1px solid #cfd6dc;border-radius:10px;padding:18px;background:#fff}h3{margin:0 0 12px;font-size:19px}
label{display:block;margin:0 0 12px;font-weight:600}input,select{display:block;box-sizing:border-box;width:100%;margin-top:4px;padding:9px;font:inherit;border:1px solid #8b98a3;border-radius:6px;background:#fff;color:inherit}
input:focus,select:focus{outline:2px solid var(--c)}.r{border-top:2px solid var(--c);padding-top:12px}.r b{display:block;font-size:30px;line-height:1.2;color:var(--c)}
p{margin:8px 0 0;font-size:14px;color:#4d5b67}a{color:inherit}`;
  if (root.customElements && !root.customElements.get('ctc-in-hand')) {
    root.customElements.define('ctc-in-hand', class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const n = (a, d) => { const v = parseFloat(this.getAttribute(a)); return v >= 0 ? v : d; };
        const s = this.attachShadow({ mode: 'open' });
        s.innerHTML = `<style>${CSS}</style><div class="b"><h3>CTC to in-hand salary</h3>
<label>Yearly CTC (₹)<input id="ctc" type="number" min="0" step="10000" inputmode="numeric" value="${n('ctc', 1200000)}"></label>
<label>Basic pay (% of CTC)<input id="basic" type="number" min="0" max="100" inputmode="decimal" value="${n('basic', 40)}"></label>
<label>PF deduction<select id="pf"><option value="cap">12% of ₹25,000 (capped)</option><option value="full">12% of full basic pay</option><option value="none">No PF</option></select></label>
<label>Professional tax a year (₹)<input id="pt" type="number" min="0" inputmode="numeric" value="${n('pt', 2400)}"></label>
<div class="r" aria-live="polite">In hand each month<b id="out"></b><p id="more"></p></div>
<p>${RULES.year}, new tax regime. Bonus and other cuts are not included. An estimate, not tax advice.</p></div>`;
        if (this.hasAttribute('credit')) {                    // off unless the site owner adds the word "credit"
          const p = document.createElement('p');
          p.innerHTML = 'Calculator by <a href="https://proficalc.com/" rel="nofollow noopener" target="_blank">ProfiCalc</a>';
          s.querySelector('.b').append(p);
        }
        const $ = (i) => s.getElementById(i), val = (i) => Math.max(0, parseFloat($(i).value) || 0);
        const run = () => {
          const r = calculate({ ctc: val('ctc'), basicPct: Math.min(100, val('basic')), pf: $('pf').value, pt: val('pt') });
          $('out').textContent = inr(Math.max(0, r.inHandMonth));
          $('more').textContent = `Tax ${inr(r.taxYear / 12)} and your PF ${inr(r.pfMonth)} a month are already taken off.` + (r.pfMonth ? ' Your employer pays the same PF from your CTC.' : '');
        };
        s.addEventListener('input', run); run();
      }
    });
  }
  root.ctcInHand = { calculate, tax, RULES };
})(typeof window !== 'undefined' ? window : globalThis);
