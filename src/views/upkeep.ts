import { TIER, tierOrder } from '../facets.ts';
import { list } from '../filters.ts';
import { noMatch } from '../ui.ts';

export function vUpkeep(): string {
  // Conditional picks first: their proof matters most.
  const L = list().sort((a, b) => tierOrder[b.verdict] - tierOrder[a.verdict]);
  if (!L.length) return noMatch;
  const cards = L.map(
    (c) =>
      `<article class="card"><h3><span class="dot t-${c.verdict}"></span> ${c.name}</h3><span class="yr">${c.years} · ${TIER[c.verdict]}</span><dl><dt>Proof to ask for</dt><dd>${c.proof}</dd><dt>If missing, budget</dt><dd>${c.deduct}</dd></dl></article>`,
  );
  return `<p class="sub">Ask for the proof; if it's missing, take the estimate off your offer. Conditional picks come first because their proof matters most.</p><div class="cards">${cards.join('')}</div>`;
}
