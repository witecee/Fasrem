export const isEmail = (e: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export const uid = (): string =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export const esc = (s: string): string =>
  String(s)
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>');

export const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayStr = (): string => localDateStr();

export const tomStr = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return localDateStr(d);
};

export const fmt12 = (h24: number, m: number): string => {
  const ap = h24 >= 12 ? 'pm' : 'am';
  let h = h24 % 12;
  if (!h) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
};

export const initials = (name: string): string =>
  name
    ? name.trim().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

export const getNextOccurrence = (
  rDate: string,
  rTime: string | null,
  repeat: { everyday: boolean; weekly: number[]; customDates: string[] },
  now: Date,
): string | null => {
  const remDT = new Date(rDate + 'T' + (rTime || '23:59'));
  if (remDT > now) return null;

  if (repeat.everyday) {
    const next = new Date(remDT);
    next.setDate(next.getDate() + 1);
    while (next <= now) next.setDate(next.getDate() + 1);
    return localDateStr(next);
  }

  const today = todayStr();
  if (repeat.weekly && repeat.weekly.length > 0) {
    for (let i = 1; i <= 28; i++) {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + i);
      const uiIndex = (dt.getDay() + 6) % 7;
      if (repeat.weekly.includes(uiIndex)) {
        return localDateStr(dt);
      }
    }
  }

  if (repeat.customDates && repeat.customDates.length > 0) {
    const sorted = [...repeat.customDates].sort();
    for (const ds of sorted) {
      if (ds < today) continue;
      const dt = new Date(ds + 'T' + (rTime || '23:59'));
      if (dt > now) return ds;
    }
  }

  return null;
};

export const sortReminders = (reminders: any[]): any[] =>
  reminders.sort((a, b) => {
    const da = new Date(a.date + 'T' + (a.time || '23:59'));
    const db = new Date(b.date + 'T' + (b.time || '23:59'));
    return da.getTime() - db.getTime();
  });