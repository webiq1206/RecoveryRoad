export const DEFAULT_DAILY_CHECK_IN_TIME = '08:00';
export function normalizeDailyCheckInTime(value:string): string | null {
  const m=/^(\d{1,2}):(\d{2})(?:\s*([ap])\.?m\.?)?$/i.exec(value.trim());
  if (!m) return null;
  let hour=Number(m[1]);
  const minute=Number(m[2]);
  if (minute>59 || (m[3] ? hour<1||hour>12 : hour>23)) return null;
  if(m[3]) hour=hour%12+(m[3].toLowerCase()==='p'?12:0);
  return String(hour).padStart(2,'0')+':'+m[2];
}
export function displayDailyCheckInTime(value:string):string {
  const time=normalizeDailyCheckInTime(value)??DEFAULT_DAILY_CHECK_IN_TIME;
  const [hour,minute]=time.split(':').map(Number);
  return (hour%12||12)+':'+String(minute).padStart(2,'0')+(hour<12?' AM':' PM');
}
