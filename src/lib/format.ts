// 날짜는 z.coerce.date()가 UTC 자정으로 만든다. 그래서 getUTC*를 써야 월이 하루 밀리지 않는다.
const ym = (d: Date) => `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

export function period(start: Date, end: Date | undefined, status: string): string {
  if (end) return ym(start) === ym(end) ? ym(start) : `${ym(start)} – ${ym(end)}`;
  return status === 'planned' ? `${ym(start)} 예정` : `${ym(start)} – 진행 중`;
}
