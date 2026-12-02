import { REF } from '../data.ts';
import { list } from '../filters.ts';
import { mid } from '../format.ts';
import { legend, noMatch, VERDICT_COLOR } from '../ui.ts';

/** The 0–60 axis runs from LO to HI seconds. */
const LO = 4.5, HI = 8.0;
const pct = (v: number) => Math.max(0, Math.min(100, ((v - LO) / (HI - LO)) * 100));

export function vSpeed(): string {
  const L = list().sort((a, b) => a.z60[0] - b.z60[0]);
  if (!L.length) return noMatch;
  const m3 = mid(REF.mazda3.z60), cam = mid(REF.camaro.z60);
  const ticks: string[] = [];
  for (let v = LO; v <= HI + 0.001; v += 0.5) ticks.push(`<span>${v.toFixed(1)}</span>`);
  let h = `<div class="panel"><h2>0–60 times, fastest first</h2><p class="d">Bars show the published range for each car. The purple line is your ${REF.mazda3.short} (about ${m3.toFixed(1)} s); the dark line is your ${REF.camaro.short} (about ${cam.toFixed(1)} s).</p>${legend}
  <div class="axis"><span class="sp"></span><div class="ticks">${ticks.join('')}</div></div>`;
  for (const c of L) {
    h += `<button class="srow" data-id="${c.id}"><span class="lab">${c.name} <small>${c.years} · ${c.hp} hp</small></span>
    <span class="track"><span class="mark m3" style="left:${pct(m3)}%"></span><span class="mark cam" style="left:${pct(cam)}%"></span>
    <span class="bar" style="left:${pct(c.z60[0])}%;width:${Math.max(1.5, pct(c.z60[1]) - pct(c.z60[0]))}%;background:${VERDICT_COLOR[c.verdict]}"></span></span></button>`;
  }
  return h + '</div>';
}
