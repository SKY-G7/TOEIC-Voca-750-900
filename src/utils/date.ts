// Asia/Seoul 기준 YYYY-MM-DD (UTC toISOString 사용 대신 오프셋 가산 후 로컬 필드로 계산)
export function getTodayString(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 3600000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDays(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const fromMs = new Date(fy, fm - 1, fd).getTime();
  const toMs = new Date(ty, tm - 1, td).getTime();
  return Math.round((toMs - fromMs) / 86400000);
}

export function formatDateKo(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const day = days[new Date(y, m - 1, d).getDay()];
  return `${y}. ${m}. ${d}. (${day})`;
}
