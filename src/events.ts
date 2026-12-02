// All user input is handled by a few delegated listeners on the document,
// because the views are redrawn as HTML strings on every change.
import { isSortKey, type GroupKey } from './facets.ts';
import { detail, render } from './render.ts';
import { PRICES, PRICE_NO_MAX, S, ZMAX_ANY, defaultFilters, type ViewKey } from './state.ts';

export function bindEvents(): void {
  document.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-view],[data-id],[data-sort],[data-close],[data-rm],#ftoggle,#fdone');
    if (!t) return;
    const lay = document.getElementById('layout')!;
    if (t.id === 'ftoggle') {
      const on = lay.classList.toggle('show');
      t.setAttribute('aria-expanded', String(on));
      return;
    }
    if (t.id === 'fdone') {
      lay.classList.remove('show');
      document.getElementById('ftoggle')!.setAttribute('aria-expanded', 'false');
      window.scrollTo(0, 0);
      return;
    }
    if (t.dataset.view) {
      S.view = t.dataset.view as ViewKey;
      render();
    } else if (t.dataset.rm) {
      const r = t.dataset.rm;
      if (r === 'all') Object.assign(S, defaultFilters());
      else if (r === 'price') { S.pmin = 0; S.pmax = PRICE_NO_MAX; }
      else if (r === 'zmax') S.zmax = ZMAX_ANY;
      else if (r === 'q') S.q = '';
      else {
        const [g, v] = r.split(':') as [GroupKey, string];
        S.sel[g] = S.sel[g].filter((x) => x !== v);
      }
      render();
    } else if (t.dataset.sort) {
      const k = t.dataset.sort;
      S.tsort = S.tsort.k === k ? { k, dir: S.tsort.dir === 1 ? -1 : 1 } : { k, dir: 1 };
      render();
    } else if (t.hasAttribute('data-close')) {
      (document.getElementById('dlg') as HTMLDialogElement).close();
    } else if (t.dataset.id) {
      detail(t.dataset.id);
    }
  });

  // The price-vs-speed dots are focusable; Enter or Space opens them.
  document.addEventListener('keydown', (e) => {
    const t = e.target as Element;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches('circle[data-id]')) {
      e.preventDefault();
      detail((t as SVGElement).dataset.id!);
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.id === 'q') {
      S.q = t.value;
      render('q');
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    if (t.dataset.g) {
      const g = t.dataset.g as GroupKey;
      const checked = (t as HTMLInputElement).checked;
      S.sel[g] = checked ? [...new Set([...S.sel[g], t.value])] : S.sel[g].filter((x) => x !== t.value);
      render();
    } else if (t.id === 'pmin' || t.id === 'pmax') {
      S[t.id] = +t.value;
      // Keep min below max by nudging the other end one step.
      if (S.pmin >= S.pmax) {
        if (t.id === 'pmin') S.pmax = PRICES[PRICES.indexOf(S.pmin) + 1]!;
        else S.pmin = PRICES[PRICES.indexOf(S.pmax) - 1]!;
      }
      render();
    } else if (t.id === 'zmax') {
      S.zmax = +t.value;
      render();
    } else if (t.id === 'sort') {
      if (isSortKey(t.value)) S.sort = t.value;
      render();
    } else if (t.dataset.cmp !== undefined) {
      S.cmp[+t.dataset.cmp] = t.value;
      render();
    }
  });

  const dlg = document.getElementById('dlg')!;
  dlg.addEventListener('click', (e) => {
    // A click on the backdrop lands on the dialog itself.
    if ((e.target as Element).id === 'dlg') (dlg as HTMLDialogElement).close();
  });
}
