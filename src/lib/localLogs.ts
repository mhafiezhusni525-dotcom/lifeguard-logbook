import { TAB_SCHEMAS, type LogTabKey } from './googleSheets';

const STORAGE_PREFIX = 'lifeguard_app_local_logs_v1_';

export function getLocalRows(tab: LogTabKey): string[][] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${tab}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []
    );
  } catch {
    return [];
  }
}

export function appendLocalRow(
  tab: LogTabKey,
  values: (string | number)[]
): void {
  const existing = getLocalRows(tab);
  const next = [...existing, values.map((v) => String(v ?? ''))];
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${tab}`, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export function deleteLocalRow(tab: LogTabKey, indexFromOriginal: number): void {
  const existing = getLocalRows(tab);
  if (indexFromOriginal < 0 || indexFromOriginal >= existing.length) return;
  const next = existing.filter((_, idx) => idx !== indexFromOriginal);
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${tab}`, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export function exportRowsToCsv(
  tab: LogTabKey,
  headers: string[] | null,
  rows: string[][]
): void {
  const cols = headers && headers.length > 0 ? headers : TAB_SCHEMAS[tab];
  const csvEscape = (v: string) => {
    const str = String(v ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    cols.map(csvEscape).join(','),
    ...rows.map((r) => cols.map((_, i) => csvEscape(r[i] ?? '')).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `LifeGuardApp_${tab}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
