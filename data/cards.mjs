// Draws the charts in data/cards.json. data/stamp.mjs calls it, so a number in braces always says what data/totals.json says.
// Maki, Friday, January 1st, 2027, 9:50 PM Pacific: "dynamically render a different graph or a new graph on the page using this data."
const HUE = ["#ff6fb5", "#ffd86b", "#b6f24a", "#5fe3d6", "#7db8ff", "#b79bff", "#ff9e6b"];
// Eight little worlds, drawn in SVG: a sun, a ringed giant, a living planet, an ice world, a storm giant, a spiral galaxy, a lava world and a moon.
// Every one is ours and made of noise and light, so no two are the same. Maki, Friday, January 1st, 2027, 9:58 PM Pacific: "pretty."
const WORLDS = [
  { f: ".03 .035", o: 4, c: ["#5a0a00", "#ff4d1f", "#ffb02e", "#fff3b0"], glow: "#ff8a2b", sun: true },
  { f: ".006 .075", o: 3, c: ["#6b3f1d", "#d79a55", "#ffe3a8", "#fff6df"], glow: "#ffd86b", ring: ["#ffe3a8", "#b6804a"] },
  { f: ".022 .03", o: 5, c: ["#06325e", "#0f7fb0", "#2f9e57", "#d7f5a0"], glow: "#7dffb0", air: true },
  { f: ".035 .02", o: 4, c: ["#0e3a63", "#4bb8e8", "#bff3ff", "#ffffff"], glow: "#9be9ff", ring: ["#d8fbff", "#5fb8d8"], tilt: 62 },
  { f: ".008 .06", o: 4, c: ["#1a1266", "#4b49d8", "#9a8bff", "#ffd1f3"], glow: "#8f8bff", storm: true },
  { galaxy: true, c: ["#ffe9ff", "#ff9be8", "#9a7bff", "#3c2a9e"], glow: "#d08bff" },
  { f: ".05 .05", o: 5, c: ["#120303", "#3a0d08", "#e8340c", "#ffd34d"], glow: "#ff5a2b" },
  { f: ".07 .07", o: 4, c: ["#3a3048", "#8d7f9e", "#cfc3dd", "#ffffff"], glow: "#e7dcff", craters: true },
];
const rgb = (h, i) => (parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3);
const world = (id, i) => {
  const w = WORLDS[i % 8], box = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">`;
  if (w.galaxy) { let stars = "", s = 9 + i; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 190; n++) { const arm = n % 3, t = Math.sqrt(rnd()) * 3.9, r = 7 + t * 21, a = t * 1.35 + arm * 2.094 + (rnd() - .5) * .55, hue = w.c[Math.min(3, Math.floor(t))]; stars += `<circle cx="${(100 + Math.cos(a) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r * .62).toFixed(1)}" r="${(.7 + rnd() * 2.1).toFixed(1)}" fill="${hue}" opacity="${(.55 + rnd() * .45).toFixed(2)}"/>`; }
    return `${box}<defs><radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffd9f6" stop-opacity=".9"/><stop offset=".6" stop-color="#9a7bff" stop-opacity=".35"/><stop offset="1" stop-color="#9a7bff" stop-opacity="0"/></radialGradient></defs><g transform="rotate(-24 100 100)"><ellipse cx="100" cy="100" rx="98" ry="62" fill="url(#${id}g)" opacity=".75"/>${stars}<circle cx="100" cy="100" r="17" fill="url(#${id}g)"/><circle cx="100" cy="100" r="6" fill="#fff"/></g></svg>`; }
  const ch = (k) => w.c.map((h) => rgb(h, k)).join(" "), R = w.ring ? 62 : 82, tilt = w.tilt ?? -20;
  const ring = (half) => w.ring ? `<g transform="rotate(${tilt} 100 100)" clip-path="url(#${id}${half})"><ellipse cx="100" cy="100" rx="88" ry="21" fill="none" stroke="${w.ring[0]}" stroke-width="9" opacity=".85"/><ellipse cx="100" cy="100" rx="97" ry="25" fill="none" stroke="${w.ring[1]}" stroke-width="3.500" opacity=".9"/><ellipse cx="100" cy="100" rx="78" ry="17" fill="none" stroke="${w.ring[1]}" stroke-width="3" opacity=".7"/></g>` : "";
  const extra = w.storm ? `<ellipse cx="122" cy="122" rx="19" ry="11" fill="#ffd1f3" opacity=".85"/><ellipse cx="122" cy="122" rx="11" ry="5.500" fill="#ff6fb5"/>` : w.craters ? [[78, 72, 13], [124, 92, 17], [88, 128, 10], [136, 138, 8], [60, 104, 7], [110, 58, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2138" opacity=".45"/><circle cx="${x + 2}" cy="${y + 2}" r="${r}" fill="none" stroke="#fff" stroke-width="1.500" opacity=".45"/>`).join("") : "";
  return `${box}<defs><filter id="${id}n" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="${w.o > 4 || w.sun ? "turbulence" : "fractalNoise"}" baseFrequency="${w.f}" numOctaves="${w.o}" seed="${i * 7 + 3}"/><feColorMatrix values="${w.o > 4 || w.sun ? "2.400 0 0 0 0 2.400 0 0 0 0 2.400 0 0 0 0" : "2.600 0 0 0 -.8 2.600 0 0 0 -.8 2.600 0 0 0 -.8"} 0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues="${ch(0)}"/><feFuncG type="table" tableValues="${ch(1)}"/><feFuncB type="table" tableValues="${ch(2)}"/></feComponentTransfer></filter><clipPath id="${id}c"><circle cx="100" cy="100" r="${R}"/></clipPath>${w.ring ? `<clipPath id="${id}a"><path d="M-20 -20h240v120h-240z"/></clipPath><clipPath id="${id}b"><path d="M-20 100h240v120h-240z"/></clipPath>` : ""}<radialGradient id="${id}s" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="${w.sun ? ".5" : ".28"}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${w.sun ? "#ff3d00" : "#05010f"}" stop-opacity="${w.sun ? ".35" : ".88"}"/></radialGradient><radialGradient id="${id}h"><stop offset="${(R / 100 - .06).toFixed(2)}" stop-color="${w.glow}" stop-opacity=".75"/><stop offset="1" stop-color="${w.glow}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#${id}h)"/>${ring("a")}<g clip-path="url(#${id}c)"><rect width="200" height="200" filter="url(#${id}n)"${w.ring || w.storm ? ` transform="rotate(${w.ring ? tilt : 12} 100 100)"` : ""}/>${extra}<circle cx="100" cy="100" r="${R}" fill="url(#${id}s)"/>${w.air ? `<circle cx="100" cy="100" r="${R - 1}" fill="none" stroke="#b9f7ff" stroke-width="3" opacity=".6"/>` : ""}</g>${ring("b")}</svg>`;
};
const safe = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/’/g, "&rsquo;");
const num = (x) => Number(String(x).replace(/<[^>]+>|,/g, ""));
export const draw = (name, c, N) => {
  const t = (x) => safe(String(x).replace(/\{([\w.]+)\}/g, (_, k) => { if (!(k in N)) throw new Error(`data/cards.json: ${name} asks for ${k}`); return `\u0001${k}\u0002${N[k]}\u0003`; })).replace(/\u0001([\w.]+)\u0002([^\u0003]*)\u0003/g, "<!--n:$1-->$2<!--/n-->");
  const kinds = {
    bars: () => { const top = Math.max(...c.rows.map((r) => r[1])); return `<ol class="neon">${c.rows.map((r, i) => `<li style="--rb:${HUE[i % 7]};--w:${((r[1] / top) * 100).toFixed(1)}%"><b>${t(r[2])}</b><span>${t(r[0])}<em>${t(r[3])}</em></span><i></i></li>`).join("")}</ol>`; },
    circles: () => { const n = c.rows.map((r) => num(t(r[0]))), top = Math.max(...n); return `<ol class="blast">${c.rows.map((r, i) => `<li style="--rb:${HUE[i % 7]};--d:${(36 + Math.sqrt(n[i] / top) * 64).toFixed(1)}"><i>${world(`w-${name}-${i}`, i)}</i><span><b>${t(r[0])}</b>${t(r[1])}<em>${t(r[2])}</em></span></li>`).join("")}</ol>`; },
    trio: () => { const top = Math.max(...c.rows.flatMap((r) => r.slice(1).map(Number))); return `<ul class="trio-key">${c.keys.map((k, i) => `<li style="--rb:${HUE[i * 2 % 7]}">${t(k)}</li>`).join("")}</ul><ol class="trio">${c.rows.map((r) => `<li><strong>${t(r[0])}</strong>${r.slice(1).map((v, i) => v === null ? "" : `<span style="--rb:${HUE[i * 2 % 7]};--w:${((v / top) * 100).toFixed(1)}%"><i></i><b aria-label="${safe(c.keys[i])}: ${v}${c.unit}">${v}${c.unit}</b></span>`).join("")}</li>`).join("")}</ol>`; },
    cards: () => c.rows.map(([hue, when, head, list]) => `<section style="--rb:${hue}"><p class="when-it">${t(when)}</p><h5>${t(head)}</h5><ul>${list.map((x) => `<li>${t(x)}</li>`).join("")}</ul></section>`).join(""),
    versus: () => `<div class="versus">${kinds.cards()}</div>`,
  };
  return `<figure class="story clockwork" id="card-${name}"><h4>${t(c.title)}</h4>${kinds[c.kind]()}<figcaption><em>${t(c.say)}</em></figcaption></figure>`;
};
