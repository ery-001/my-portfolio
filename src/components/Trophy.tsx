/** A trophy drawn in dots, like the particle scenes. An illustration, not the real award. */

const W = 320, H = 180, STEP = 4.6;

function inside(x: number, y: number) {
  const dx = Math.abs(x - W / 2);
  if (y >= 26 && y <= 98) {
    const t = (y - 26) / 72;
    if (dx < 42 * Math.sqrt(1 - t ** 2.6) + 4) return true; // bowl
    const ring = Math.hypot((dx - 44) / 21, (y - 50) / 22);
    return dx > 40 && ring > 0.66 && ring < 1.06; // handles
  }
  if (y > 98 && y < 126) return dx < 5 + ((y - 112) / 14) ** 2 * 7; // stem
  if (y >= 126 && y < 134) return dx < 26;
  return y >= 138 && y < 158 && dx < 38; // base
}

function star(x: number, y: number) {
  const dx = x - W / 2, dy = y - 56;
  const a = Math.atan2(dx, -dy);
  const k = Math.abs((((a / (Math.PI * 2)) * 5 + 5.5) % 1) - 0.5) * 2; // 1 at a point, 0 between
  return Math.hypot(dx, dy) < 9 + 12 * (1 - k);
}

const dots: { x: number; y: number; r: number; hot: boolean }[] = [];
for (let row = 0; row * STEP * 0.87 < H; row++)
  for (let col = 0; col * STEP < W; col++) {
    const x = col * STEP + (row % 2) * (STEP / 2);
    const y = row * STEP * 0.87;
    if (!inside(x, y)) continue;
    // Lit from the upper left.
    const light = 1 - Math.min(1, Math.hypot(x - 138, y - 40) / 125);
    dots.push({ x: +x.toFixed(1), y: +y.toFixed(1), r: +(0.95 + light * 1.05).toFixed(2), hot: star(x, y) });
  }

export default function Trophy() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Drawing of a trophy with a star">
      {dots.map((d) => <circle key={`${d.x} ${d.y}`} cx={d.x} cy={d.y} r={d.hot ? d.r + 0.35 : d.r} fill={d.hot ? "#ffd83d" : "#fff"} />)}
    </svg>
  );
}
