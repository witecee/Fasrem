import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppState, Reminder, CalendarEvent, InboxItem, Settings, User, Priority,
} from '../types';
import { uid, localDateStr, sortReminders } from '../utils';

const DEFAULT_SETTINGS: Settings = {
  quiet: false,
  qFrom: '22:00',
  qTo: '07:00',
  snooze: false,
  tone: 'System Default',
};

interface AppStore extends AppState {
  getCurrentUser: () => User | null;
  saveUser: (user: User) => void;
  loginAs: (email: string) => void;
  logout: () => void;
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt'>) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  markDone: (id: string) => void;
  addInboxItem: (text: string) => void;
  markInboxRead: (index: number) => void;
  addEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  updateSettings: (updates: Partial<Settings>) => void;
  processRecurringReminders: () => void;
  clearAllData: () => void;
  seedDemoData: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      loggedIn: false,
      cur: null,
      users: {},
      reminders: [],
      inbox: [],
      sett: DEFAULT_SETTINGS,
      ob: false,
      events: [],

      getCurrentUser: () => {
        const { cur, users } = get();
        return cur && users[cur] ? users[cur] : null;
      },

      saveUser: (user) => {
        const { cur } = get();
        if (cur) {
          set(state => ({
            users: { ...state.users, [cur]: user },
          }));
        }
      },

      loginAs: (email) => {
        set(state => {
          const newState = { ...state, loggedIn: true, cur: email };
          if (!state.reminders.length) {
            return { ...newState, ...seedDemo() };
          }
          return newState;
        });
      },

      logout: () => {
        set({ loggedIn: false, cur: null });
      },

      addReminder: (reminder) => {
        const newReminder: Reminder = {
          ...reminder,
          id: uid(),
          createdAt: Date.now(),
        };
        set(state => ({
          reminders: sortReminders([newReminder, ...state.reminders]),
          inbox: [
            { text: `Reminder set: ${reminder.title}`, unread: true, ts: Date.now() },
            ...state.inbox,
          ],
        }));
      },

      updateReminder: (id, updates) => {
        set(state => ({
          reminders: sortReminders(
            state.reminders.map(r =>
              r.id === id ? { ...r, ...updates, done: false } : r
            )
          ),
        }));
      },

      deleteReminder: (id) => {
        set(state => ({
          reminders: state.reminders.filter(r => r.id !== id),
        }));
      },

      markDone: (id) => {
        set(state => ({
          reminders: state.reminders.map(r =>
            r.id === id ? { ...r, done: true } : r
          ),
        }));
      },

      addInboxItem: (text) => {
        set(state => ({
          inbox: [{ text, unread: true, ts: Date.now() }, ...state.inbox],
        }));
      },

      markInboxRead: (index) => {
        set(state => ({
          inbox: state.inbox.map((item, i) =>
            i === index ? { ...item, unread: false } : item
          ),
        }));
      },

      addEvent: (event) => {
        const newEvent: CalendarEvent = {
          ...event,
          id: 'ev_' + uid(),
          createdAt: Date.now(),
        };
        set(state => ({ events: [newEvent, ...state.events] }));
      },

      updateEvent: (id, updates) => {
        set(state => ({
          events: state.events.map(e =>
            e.id === id ? { ...e, ...updates } : e
          ),
        }));
      },

      deleteEvent: (id) => {
        set(state => ({ events: state.events.filter(e => e.id !== id) }));
      },

      updateSettings: (updates) => {
        set(state => ({ sett: { ...state.sett, ...updates } }));
      },

      processRecurringReminders: () => {
        const now = new Date();
        const today = localDateStr();
        let updated = false;

        set(state => {
          const reminders = state.reminders.map(r => {
            if (r.done) return r;
            const rp = r.repeat || {};
            if (
              !rp.everyday &&
              !(rp.weekly && rp.weekly.length > 0) &&
              !(rp.customDates && rp.customDates.length > 0)
            ) {
              return r;
            }

            const nextDate = getNextOccurrenceFromStore(r.date, r.time, rp, now);
            if (nextDate && nextDate !== r.date) {
              updated = true;
              return { ...r, date: nextDate, done: false };
            }
            return r;
          });

          if (!updated) return {};
          return { reminders: sortReminders(reminders) };
        });
      },

      clearAllData: () => {
        set({ reminders: [], inbox: [], events: [] });
      },

      seedDemoData: () => {
        const t = localDateStr();
        const tom = new Date();
        tom.setDate(tom.getDate() + 1);
        const tomStr2 = localDateStr(tom);
        const now = new Date();
        const pastH = `${String(now.getHours() - 2).padStart(2, '0')}:00`;

        const reminders: Reminder[] = [
          {
            id: uid(), title: 'Use hair lotion at night',
            priority: 'HIGH', date: t, time: '23:00',
            notifications: [], repeat: { everyday: false, weekly: [], repeatType: 'none', customDates: [] },
            done: false, expanded: false, createdAt: Date.now(),
          },
          {
            id: uid(), title: 'Get ready for meeting',
            priority: 'MEDIUM', date: t, time: '12:45',
            notifications: [], repeat: { everyday: false, weekly: [], repeatType: 'none', customDates: [] },
            done: false, expanded: false, createdAt: Date.now(),
          },
          {
            id: uid(), title: 'Fill groceries for this month',
            priority: 'LOW', date: t, time: null,
            notifications: [], repeat: { everyday: false, weekly: [], repeatType: 'none', customDates: [] },
            done: false, expanded: false, createdAt: Date.now(),
          },
          {
            id: uid(), title: 'Attend the design workshop today at any cost',
            priority: 'HIGH', date: t, time: '14:00',
            notifications: [], repeat: { everyday: false, weekly: [], repeatType: 'none', customDates: [] },
            done: false, expanded: false, createdAt: Date.now(),
          },
          {
            id: uid(), title: 'Call dentist for appointment',
            priority: 'MEDIUM', date: tomStr2, time: '10:00',
            notifications: [], repeat: { everyday: false, weekly: [], repeatType: 'none', customDates: [] },
            done: false, expanded: false, createdAt: Date.now(),
          },
        ];

        const inbox: InboxItem[] = [
          { text: 'Reminder set: Use hair lotion at night', unread: true, ts: Date.now() },
        ];

        set({ reminders, inbox });
      },
    }),
    {
      name: 'fasrem_v4',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        loggedIn: state.loggedIn,
        cur: state.cur,
        users: state.users,
        reminders: state.reminders,
        inbox: state.inbox,
        sett: state.sett,
        ob: state.ob,
        events: state.events,
      }),
    }
  )
);

function getNextOccurrenceFromStore(
  rDate: string,
  rTime: string | null,
  rp: { everyday: boolean; weekly: number[]; customDates: string[] },
  now: Date,
): string | null {
  const remDT = new Date(rDate + 'T' + (rTime || '23:59'));
  if (remDT > now) return null;

  if (rp.everyday) {
    const next = new Date(remDT);
    next.setDate(next.getDate() + 1);
    while (next <= now) next.setDate(next.getDate() + 1);
    return localDateStr(next);
  }

  const today = localDateStr();
  if (rp.weekly && rp.weekly.length > 0) {
    for (let i = 1; i <= 28; i++) {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + i);
      const uiIndex = (dt.getDay() + 6) % 7;
      if (rp.weekly.includes(uiIndex)) return localDateStr(dt);
    }
  }

  if (rp.customDates && rp.customDates.length > 0) {
    const sorted = [...rp.customDates].sort();
    for (const ds of sorted) {
      if (ds < today) continue;
      const dt = new Date(ds + 'T' + (rTime || '23:59'));
      if (dt > now) return ds;
    }
  }

  return null;
}

function seedDemo() {
  return {};
}
