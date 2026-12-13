// Usage: node design/tools/pen-mark.mjs  (prints the path for src/assets/icons/pen-mark.svg)
// Button pen mark: a short tapered stroke that leaves the label at the pen's weight, eases off and ends at a lemon dot.
// Box 24 x 10. Stroke x 0.6 -> 17.4, 2.3 px at the label easing to 0.7 px; dot centre (20.6, 5.05) is the circle in pen-mark.svg.
const seed = 3;
const n = 24, x0 = 0.6, x1 = 17.4, top = [], bot = [];

for (let i = 0; i <= n; i++) {
  const t = i / n, u = 1 - t;
  const y = 5.2 + 3*u*u*t*0.9 - 3*u*t*t*1.1 + 0.12*Math.sin(t*8+seed);
  const w = 2.3 - 1.6 * t ** 1.3 + 0.18*Math.sin(t*6.1+seed*2)*Math.sin(Math.PI*t);
  const x = x0 + (x1 - x0) * t;
  top.push(`${x.toFixed(2)},${(y - w/2).toFixed(2)}`);
  bot.unshift(`${x.toFixed(2)},${(y + w/2).toFixed(2)}`);
}

const d = `M${top.join('L')}L${bot.join('L')}Z`;

console.log(d);
