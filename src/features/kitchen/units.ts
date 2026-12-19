// Kitchen units used in Indian homes, converted to metric for nutrition and shopping.

export type MetricUnit = 'g' | 'ml';

type UnitRule = { metric: MetricUnit; factor: number };

export const KITCHEN_UNITS: Readonly<Record<string, UnitRule | 'already-metric'>> = {
  g: 'already-metric',
  ml: 'already-metric',
  kg: { metric: 'g', factor: 1000 },
  l: { metric: 'ml', factor: 1000 },
  tsp: { metric: 'ml', factor: 5 },
  tbsp: { metric: 'ml', factor: 15 },
  chamoch: { metric: 'ml', factor: 15 },
  bati: { metric: 'ml', factor: 150 },
  katori: { metric: 'ml', factor: 150 },
  cup: { metric: 'ml', factor: 200 },
  mutthi: { metric: 'g', factor: 40 },
  handful: { metric: 'g', factor: 40 },
  pinch: { metric: 'g', factor: 1 },
};

export function convertToMetric(qty: number, unit: string): { qty: number; unit: MetricUnit } | null {
  if (!Number.isFinite(qty) || qty < 0) return null;
  const rule = KITCHEN_UNITS[unit.toLowerCase()];
  if (!rule) return null;
  if (rule === 'already-metric') {
    return unit.toLowerCase() === 'kg' || unit.toLowerCase() === 'l'
      ? null
      : { qty, unit: unit.toLowerCase() as MetricUnit };
  }
  return { qty: Math.round(qty * rule.factor * 10) / 10, unit: rule.metric };
}

export function formatMetric(metric: { qty: number; unit: MetricUnit }): string {
  if (metric.unit === 'g' && metric.qty >= 1000) return `${metric.qty / 1000} kg`;
  if (metric.unit === 'ml' && metric.qty >= 1000) return `${metric.qty / 1000} L`;
  return `${metric.qty} ${metric.unit}`;
}

/** Human text with the Indian measure and the metric value, e.g. "2 bati (300 ml)". */
export function describeMeasure(qty: number, unit: string): string {
  const lower = unit.toLowerCase();
  const metric = convertToMetric(qty, lower);
  const base = `${qty} ${unit}`;
  if (!metric) return base;
  if (lower === 'g' || lower === 'ml') return formatMetric(metric);
  return `${base} (${formatMetric(metric)})`;
}
