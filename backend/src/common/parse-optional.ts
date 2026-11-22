/**
 * Tolerant numeric query-param parsing.
 * Built-in NestJS pipes (ParseIntPipe etc.) throw 400s when an OPTIONAL
 * query param is absent — these helpers return undefined instead.
 */
export function parseOptionalInt(value?: string): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : undefined;
}

export function parseOptionalFloat(value?: string): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
