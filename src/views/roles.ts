import { CARS, ROLES } from '../data.ts';
import { pass, sorter, stats } from '../filters.ts';
import { S } from '../state.ts';
import { legend, row } from '../ui.ts';

export function vRoles(): string {
  const keys = S.sel.job.length ? S.sel.job : Object.keys(ROLES);
  let h = legend + '<div class="roles">';
  for (const k of keys) {
    const role = ROLES[k];
    if (!role) continue;
    const L = CARS.filter((c) => c.roles.includes(k) && pass(c, 'job')).sort(sorter());
    const st = stats(L);
    h += `<section class="role"><h2>${role.name}</h2><p class="d">${role.desc}</p>`;
    if (!st) {
      h += '<p class="empty">Nothing here with your current filters. Remove a filter above to widen the search.</p></section>';
      continue;
    }
    h += `<dl class="stats">
      <div><dt>Cars</dt><dd>${st.n}</dd></div>
      <div><dt>Price span</dt><dd>$${st.lo}–${st.hi}k</dd></div>
      <div><dt>Typical 0–60</dt><dd>${st.med.toFixed(1)} s</dd></div>
      <div><dt>Average power</dt><dd>${st.hp} hp</dd></div>
      <div><dt>Fastest</dt><dd>${st.fast.name.replace(/ \(.*\)/, '').split(',')[0]}</dd></div>
      <div><dt>Best highway mpg</dt><dd>${st.eco.mpg[1]} mpg</dd></div></dl>`;
    h += L.map(row).join('') + '</section>';
  }
  return h + '</div>';
}
