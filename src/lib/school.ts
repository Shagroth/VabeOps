// Dates entered by staff and shown to participants share the same zone.
// Prisma stores an instant in UTC, regardless of the host time zone.
export const SCHOOL_ZONE = "Asia/Tbilisi";
const MS_DAY = 86_400_000;
const displayDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: SCHOOL_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function schoolDay(date: Date) {
  const data = Object.fromEntries(displayDay.formatToParts(date).map((p) => [p.type, p.value]));
  return `${data.year}-${data.month}-${data.day}`;
}

export function schoolTime(input: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(input)) return null;
  const instant = new Date(input + ":00+04:00");
  if (!Number.isFinite(instant.valueOf()) || schoolDay(instant) !== input.slice(0, 10)) return null;
  return instant;
}

export function stamp(date: Date, withTime = true) {
  return date.toLocaleString("ru-RU", {
    timeZone: SCHOOL_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function meetingUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function timeline(now: Date, applications: Date[], work: Date[]) {
  const days = Array.from({ length: 7 }, (_, i) => new Date(now.getTime() - (6 - i) * MS_DAY));
  const inbox = applications.map(schoolDay);
  const versions = work.map(schoolDay);
  return days.map((date) => {
    const key = schoolDay(date);
    return {
      key,
      label: date.toLocaleDateString("ru-RU", { timeZone: SCHOOL_ZONE, weekday: "short" }),
      date: stamp(date, false),
      applications: inbox.filter((d) => d === key).length,
      submissions: versions.filter((d) => d === key).length,
    };
  });
}

export function plural(n: number, one: string, few: string, many: string) {
  const end = Math.abs(n) % 100;
  return end >= 11 && end <= 14 ? many : end % 10 === 1 ? one : end % 10 >= 2 && end % 10 <= 4 ? few : many;
}
