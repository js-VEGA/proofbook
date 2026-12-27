// 날짜는 z.coerce.date()가 UTC 자정으로 만든다. 그래서 getUTC*를 써야 월이 하루 밀리지 않는다.
const ym = (d: Date) => `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

export function period(start: Date, end: Date | undefined, status: string): string {
  if (end) return ym(start) === ym(end) ? ym(start) : `${ym(start)} – ${ym(end)}`;
  return status === 'planned' ? `${ym(start)} 예정` : `${ym(start)} – 진행 중`;
}

// 상태를 바로 옆에 따로 적는 곳(카드, 상세)에서 쓴다. "진행 중"이 두 번 나오지 않게 시작 월만 적는다.
export function periodBesideStatus(start: Date, end: Date | undefined, status: string): string {
  if (end) return period(start, end, status);
  return status === 'planned' ? ym(start) : `${ym(start)}부터`;
}

// 로그 날짜는 한국 시간 기준 YYYY-MM-DD. sv-SE 로케일이 이 형태로 찍어 준다. (수동 로그의 UTC 자정도 한국 시간으론 같은 날이다)
const ymdFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
export const ymd = (d: Date) => ymdFmt.format(d);
