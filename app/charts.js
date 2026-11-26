// charts.js — small SVG chart helpers, drawn by hand. No library, no network:
// every chart is built from the household's own figures and returned as markup.

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Grouped bar chart: income beside spending for each month in `rows`.
// rows: [{ month, income, spending }]
export function incomeSpendingChart(rows) {
  const width = 640;
  const height = 300;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 14;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spending))) * 1.08;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / rows.length;
  const barW = Math.min(34, groupW / 3);
  const y = (v) => padTop + plotH - (v / max) * plotH;
  const money = (v) => '$' + Math.round(v).toLocaleString('en-US');

  let bars = '';
  rows.forEach((row, i) => {
    const cx = padLeft + groupW * i + groupW / 2;
    bars += `<rect x="${(cx - barW - 3).toFixed(1)}" y="${y(row.income).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(row.income)).toFixed(1)}" rx="3" fill="#2e6f5e"><title>${esc(row.month)} income ${money(row.income)}</title></rect>`;
    bars += `<rect x="${(cx + 3).toFixed(1)}" y="${y(row.spending).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(row.spending)).toFixed(1)}" rx="3" fill="#d98e32"><title>${esc(row.month)} spending ${money(row.spending)}</title></rect>`;
    bars += `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="chart-label">${esc(row.month)}</text>`;
  });

  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padTop + plotH - plotH * f;
    return `<line x1="${padLeft}" y1="${gy.toFixed(1)}" x2="${width - 16}" y2="${gy.toFixed(1)}" class="chart-grid"/><text x="${padLeft - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="chart-label">${money(max * f)}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart of monthly income against spending" class="chart-svg">${grid}${bars}</svg>`;
}

// Donut chart: spending share per category.
// slices: [{ label, value, color }]
export function categoryDonut(slices) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 92;
  const inner = 58;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let offset = -Math.PI / 2;
  let paths = '';
  slices.forEach((slice) => {
    if (slice.value <= 0) return;
    const frac = slice.value / total;
    const a0 = offset;
    const a1 = offset + frac * Math.PI * 2;
    offset = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${slice.color}"><title>${esc(slice.label)}: $${slice.value.toFixed(2)} (${(frac * 100).toFixed(1)}%)</title></path>`;
  });
  const pct = total > 0 ? '$' + total.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '$0';
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Donut chart of spending by category" class="chart-svg donut"><g>${paths}</g><text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${pct}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="chart-label">spent in Nov</text></svg>`;
}

// Horizontal spent-vs-budget bar for one category. Returns markup, not a chart:
// used by the planner and the breakdown pages.
export function budgetBar(spent, budget, color) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const over = budget > 0 && spent > budget;
  return `<div class="meter" role="img" aria-label="$${spent.toFixed(2)} spent of a $${budget.toFixed(2)} budget"><span class="meter-fill${over ? ' over' : ''}" style="width:${pct.toFixed(1)}%;background:${color}"></span></div>`;
}
