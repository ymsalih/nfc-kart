/** Bu haftanın (pazartesi) ve bu ayın başladığı an, Türkiye saatiyle. Türkiye 2016'dan beri hep UTC+3'tür. */
export function periodStarts(now: Date): { week: Date; month: Date } {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  const midnight = (day: string) => new Date(`${day}T00:00:00+03:00`);
  const daysSinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  return {
    week: new Date(midnight(today).getTime() - daysSinceMonday * 86_400_000),
    month: midnight(`${today.slice(0, 7)}-01`),
  };
}
