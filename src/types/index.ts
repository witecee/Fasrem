export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface User {
  name: string;
  email: string;
  password: string;
  workspace: string;
  dob: string;
  avatarUrl: string;
}

export interface RepeatObj {
  everyday: boolean;
  weekly: number[];
  repeatType: 'none' | 'custom';
  customDates: string[];
}

export interface Reminder {
  id: string;
  title: string;
  priority: Priority;
  date: string;
  time: string | null;
  notifications: string[];
  addedManualTimes?: string[];
  deletedAutoOffsets?: number[];
  repeat: RepeatObj;
  done: boolean;
  expanded: boolean;
  createdAt: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  color: string;
  time: string | null;
  notifications: string[];
  repeat: RepeatObj;
  done: boolean;
  createdAt: number;
}

export interface InboxItem {
  text: string;
  unread: boolean;
  ts: number;
}

export interface Settings {
  quiet: boolean;
  qFrom: string;
  qTo: string;
  snooze: boolean;
  tone: string;
}

export interface AppState {
  loggedIn: boolean;
  cur: string | null;
  users: Record<string, User>;
  reminders: Reminder[];
  inbox: InboxItem[];
  sett: Settings;
  ob: boolean;
  events: CalendarEvent[];
}

export type TabType = 'All' | 'Today' | 'Tomorrow' | 'Done';

export type ScreenId =
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'home'
  | 'calendar'
  | 'reminders'
  | 'search'
  | 'inbox'
  | 'settings'
  | 'profile'
  | 'password'
  | 'data'
  | 'activity'
  | 'notification-sound'
  | 'privacy-policy'
  | 'app-version'
  | 'add'
  | 'tp';

export interface NavigationParamList {
  Main: undefined;
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  Calendar: undefined;
  Reminders: undefined;
  Search: undefined;
  Inbox: undefined;
  Settings: undefined;
  Profile: undefined;
  Password: undefined;
  Data: undefined;
  Activity: undefined;
  NotificationSound: undefined;
  PrivacyPolicy: undefined;
  AppVersion: undefined;
  Add: { editReminder?: Reminder } | undefined;
  TimePicker: undefined;
}