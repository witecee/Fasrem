import React, { useState, useEffect, useReducer } from 'react';
import {
  View, Text, TextInput, Pressable, ScrollView, StyleSheet, Dimensions,
  KeyboardAvoidingView, Platform, FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, MONTHS_FULL, WEEKDAYS_SHORT, PRIORITY_COLORS } from '../constants';
import { useAppStore } from '../store';
import { Reminder, Priority } from '../types';
import { todayStr, tomStr, localDateStr, fmt12, uid } from '../utils';
import BottomSheet from '../components/BottomSheet';
import Toast from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

const { width: W } = Dimensions.get('window');
const ITEM_H = 52;

const WEEKDAYS_FULL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

type FormState = {
  title: string;
  date: string;
  time: string;
  priority: Priority;
  everyday: boolean;
  weekly: number[];
  customDates: string[];
  repeatOpen: boolean;
  notifications: { time: string; isManual: boolean }[];
  addManualTimes: string[];
};

type Action =
  | { type: 'SET_TITLE'; payload: string }
  | { type: 'SET_DATE'; payload: string }
  | { type: 'SET_TIME'; payload: string }
  | { type: 'SET_PRIORITY'; payload: Priority }
  | { type: 'SET_EVERYDAY'; payload: boolean }
  | { type: 'TOGGLE_WEEKDAY'; payload: number }
  | { type: 'ADD_CUSTOM_DATE'; payload: string }
  | { type: 'REMOVE_CUSTOM_DATE'; payload: number }
  | { type: 'TOGGLE_REPEAT_OPEN' }
  | { type: 'ADD_NOTIF'; payload: string }
  | { type: 'REMOVE_NOTIF'; payload: number }
  | { type: 'RESET' };

function reducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case 'SET_TITLE': return { ...state, title: action.payload };
    case 'SET_DATE': return { ...state, date: action.payload };
    case 'SET_TIME': return { ...state, time: action.payload };
    case 'SET_PRIORITY': return { ...state, priority: action.payload };
    case 'SET_EVERYDAY': return { ...state, everyday: action.payload };
    case 'TOGGLE_WEEKDAY':
      return {
        ...state,
        weekly: state.weekly.includes(action.payload)
          ? state.weekly.filter(d => d !== action.payload)
          : [...state.weekly, action.payload],
      };
    case 'ADD_CUSTOM_DATE':
      if (state.customDates.includes(action.payload)) return state;
      return { ...state, customDates: [...state.customDates, action.payload].sort() };
    case 'REMOVE_CUSTOM_DATE':
      return { ...state, customDates: state.customDates.filter((_, i) => i !== action.payload) };
    case 'TOGGLE_REPEAT_OPEN':
      return { ...state, repeatOpen: !state.repeatOpen };
    case 'ADD_NOTIF':
      return { ...state, notifications: [...state.notifications, { time: action.payload, isManual: true }], addManualTimes: [...state.addManualTimes, action.payload] };
    case 'REMOVE_NOTIF':
      return { ...state, notifications: state.notifications.filter((_, i) => i !== action.payload) };
    case 'RESET':
      return initState(null, null);
    default: return state;
  }
}

function getDefaultTime(): string {
  const d = new Date(Date.now() + 60000);
  const h = d.getHours();
  const m = d.getMinutes();
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function initState(rem?: Reminder | null, ds?: string | null): FormState {
  const now = new Date(Date.now() + 60000);
  const dh = now.getHours();
  const dm = now.getMinutes();
  const defaultTime = `${String(dh).padStart(2, '0')}:${String(dm).padStart(2, '0')}`;

  if (rem) {
    return {
      title: rem.title,
      date: rem.date,
      time: rem.time || getDefaultTime(),
      priority: rem.priority,
      everyday: rem.repeat?.everyday || false,
      weekly: rem.repeat?.weekly || [],
      customDates: rem.repeat?.customDates || [],
      repeatOpen: true,
      notifications: (rem.notifications || []).map(n => ({ time: n.split('|')[0], isManual: n.includes('|manual|') })),
      addManualTimes: rem.addedManualTimes || [],
    };
  }

  return {
    title: '',
    date: ds || todayStr(),
    time: defaultTime,
    priority: 'HIGH',
    everyday: false,
    weekly: [],
    customDates: [],
    repeatOpen: true,
    notifications: [],
    addManualTimes: [],
  };
}

export default function AddScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const route = useRoute();
  const editReminder: Reminder | undefined = (route.params as any)?.editReminder;
  const addReminder = useAppStore(s => s.addReminder);
  const updateReminder = useAppStore(s => s.updateReminder);
  const deleteReminder = useAppStore(s => s.deleteReminder);

  const isEdit = !!editReminder;
  const [form, dispatch] = useReducer(reducer, editReminder, initState);
  const [titleErr, setTitleErr] = useState('');
  const [calVisible, setCalVisible] = useState(false);
  const [calY, setCalY] = useState(new Date().getFullYear());
  const [calM, setCalM] = useState(new Date().getMonth());
  const [calSel, setCalSel] = useState(editReminder?.date || todayStr());
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [notifManualVisible, setNotifManualVisible] = useState(false);
  const [manualTime, setManualTime] = useState({ h: 9, m: 0, ap: 'am' as 'am' | 'pm' });

  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  const today = todayStr();
  const tomorrow = tomStr();

  const getBadgeDate = (ds: string) => {
    const d = new Date(ds + 'T12:00');
    if (ds === today) return 'Today';
    if (ds === tomorrow) return 'Tomorrow';
    return `${d.getDate()} ${MONTHS_FULL[d.getMonth()].slice(0, 3)}`;
  };

  const getBadgeDay = (ds: string) => {
    const d = new Date(ds + 'T12:00');
    if (ds === today) return WEEKDAYS_FULL[d.getDay()] + ', Today';
    if (ds === tomorrow) return WEEKDAYS_FULL[d.getDay()] + ', Tomorrow';
    return WEEKDAYS_FULL[d.getDay()] + ', ' + d.getFullYear();
  };

  const handleSave = () => {
    const title = form.title.trim();
    if (!title) { setTitleErr('Title is required'); return; }
    setTitleErr('');

    const timeMatch = form.time.match(/^(\d{2}):(\d{2})$/);
    if (!timeMatch) { showToast('Please select a valid time'); return; }

    const selDT = new Date(form.date + 'T' + form.time);
    if (selDT <= new Date()) { showToast('Please select a future time'); return; }

    if (isEdit) {
      updateReminder(editReminder!.id, {
        title,
        date: form.date,
        time: form.time,
        priority: form.priority,
        notifications: form.notifications.filter(n => !n.isManual || form.addManualTimes.includes(n.time)).map(n => n.time),
        addedManualTimes: form.addManualTimes,
        repeat: { everyday: form.everyday, weekly: form.weekly, repeatType: form.customDates.length > 0 ? 'custom' : 'none', customDates: form.customDates },
        done: false,
      });
      showToast('Reminder updated!');
    } else {
      addReminder({
        title,
        date: form.date,
        time: form.time,
        priority: form.priority,
        notifications: form.notifications.map(n => n.time),
        addedManualTimes: form.addManualTimes,
        repeat: { everyday: form.everyday, weekly: form.weekly, repeatType: form.customDates.length > 0 ? 'custom' : 'none', customDates: form.customDates },
        done: false,
        expanded: false,
      });
      showToast('Reminder added!');
    }
    navigation.goBack();
  };

  const handleDelete = () => setDeleteModalVisible(true);

  const confirmDelete = () => {
    if (editReminder) {
      deleteReminder(editReminder.id);
      setDeleteModalVisible(false);
      navigation.goBack();
      showToast('Reminder deleted');
    }
  };

  const openTimePicker = () => {
    navigation.navigate('TimePicker', {
      initialHour: parseInt(form.time.split(':')[0]),
      initialMinute: parseInt(form.time.split(':')[1]),
      onSelect: (h: number, m: number, ap: 'am' | 'pm') => {
        let h24 = h;
        if (ap === 'pm') h24 = h === 12 ? 12 : h + 12;
        else h24 = h === 12 ? 0 : h;
        dispatch({ type: 'SET_TIME', payload: `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}` });
      },
    });
  };

  const addManualNotif = () => {
    const [h, m] = form.time.split(':').map(Number);
    let dh = h - 1;
    let dm = m;
    if (dh < 0) { dh = 23; }
    const ap: 'am' | 'pm' = dh >= 12 ? 'pm' : 'am';
    const h12 = dh % 12 || 12;
    const notifT = `${String(h12).padStart(2, '0')}:${String(dm).padStart(2, '0')}`;
    dispatch({ type: 'ADD_NOTIF', payload: notifT });
    setNotifManualVisible(false);
  };

  const daysInMonth = new Date(calY, calM + 1, 0).getDate();
  const firstDay = new Date(calY, calM, 1).getDay();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#f5f5f2' }}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <View style={styles.titlePill}>
          <Text style={styles.titlePillText}>{isEdit ? 'Edit Reminder' : 'Create Reminder'}</Text>
        </View>
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title Card */}
        <View style={styles.titleCard}>
          <TextInput
            style={styles.titleInput}
            value={form.title}
            onChangeText={t => { dispatch({ type: 'SET_TITLE', payload: t }); setTitleErr(''); }}
            placeholder="Exactly what do you want to remember?"
            placeholderTextColor="#cacac8"
            multiline
          />
          {titleErr ? <Text style={styles.titleErr}>{titleErr}</Text> : null}
        </View>

        {/* Date Card */}
        <Pressable style={styles.dateCard} onPress={() => setCalVisible(true)}>
          <View>
            <Text style={styles.dateCardLabel}>Date</Text>
            <Text style={styles.dateCardBig}>{getBadgeDate(form.date)}</Text>
            <Text style={styles.dateCardSub}>{getBadgeDay(form.date)}</Text>
          </View>
          <Text style={styles.dateCardArrow}>→</Text>
        </Pressable>

        {/* Time Row */}
        <Pressable style={styles.timeRow} onPress={openTimePicker}>
          <View>
            <Text style={styles.timeRowLabel}>Time</Text>
            <Text style={styles.timeRowVal}>{form.time ? fmt12(parseInt(form.time.split(':')[0]), parseInt(form.time.split(':')[1])) : '—'}</Text>
          </View>
          <Text style={styles.dateCardArrow}>→</Text>
        </Pressable>

        {/* Priority */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority</Text>
          <View style={styles.priBtns}>
            {(['HIGH', 'MEDIUM', 'LOW'] as Priority[]).map(p => (
              <Pressable
                key={p}
                style={[styles.priBtn, form.priority === p ? { backgroundColor: PRIORITY_COLORS[p] } : { backgroundColor: '#e0e0e0' }]}
                onPress={() => dispatch({ type: 'SET_PRIORITY', payload: p })}
              >
                <View style={[styles.priDot, form.priority !== p && { borderColor: '#9E9E9E' }]} />
                <Text style={[styles.priBtnText, form.priority !== p && { color: '#9E9E9E' }]}>{p}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.notifList}>
            {form.notifications.length === 0 && (
              <View style={styles.notifEmpty}>
                <Text style={styles.notifEmptyText}>No notifications</Text>
              </View>
            )}
            {form.notifications.map((n, i) => (
              <View key={i} style={styles.notifRow}>
                <View style={styles.notifIcon} />
                <View style={styles.notifInfo}>
                  <Text style={styles.notifLabel}>{n.isManual ? 'Custom alert' : 'Auto alert'}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </View>
                <Pressable style={styles.notifDel} onPress={() => dispatch({ type: 'REMOVE_NOTIF', payload: i })}>
                  <Text style={{ color: '#e53935', fontSize: 12 }}>✕</Text>
                </Pressable>
              </View>
            ))}
            <Pressable style={styles.addNotifBtn} onPress={() => {
              const [h, m] = form.time.split(':').map(Number);
              let notifH = h - 1;
              if (notifH < 0) notifH = 23;
              const h12 = notifH % 12 || 12;
              const notifT = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
              dispatch({ type: 'ADD_NOTIF', payload: notifT });
            }}>
              <Text style={styles.addNotifText}>+ Add notification</Text>
            </Pressable>
          </View>
        </View>

        {/* Repeat */}
        <View style={styles.section}>
          <View style={styles.repeatHeader}>
            <Text style={styles.sectionTitle}>Repeat</Text>
            <Pressable onPress={() => dispatch({ type: 'TOGGLE_REPEAT_OPEN' })}>
              <Text style={{ fontSize: 16, color: COLORS.sec }}>{form.repeatOpen ? '−' : '+'}</Text>
            </Pressable>
          </View>

          {form.repeatOpen && (
            <View style={styles.repeatBody}>
              <View style={styles.repeatRow}>
                <Text style={styles.repeatLabel}>Everyday</Text>
                <Pressable onPress={() => dispatch({ type: 'SET_EVERYDAY', payload: !form.everyday })}>
                  <View style={[styles.toggle, form.everyday && styles.toggleOn]}>
                    <View style={[styles.toggleThumb, form.everyday && styles.toggleThumbOn]} />
                  </View>
                </Pressable>
              </View>

              <View style={[styles.weeklySection, form.everyday && { opacity: 0.4 }]}>
                <Text style={styles.repeatSubLabel}>Weekly</Text>
                <View style={styles.weekPills}>
                  {[0,1,2,3,4,5,6].map(d => (
                    <Pressable
                      key={d}
                      style={[styles.dayPill, form.weekly.includes(d) && styles.dayPillOn]}
                      onPress={() => !form.everyday && dispatch({ type: 'TOGGLE_WEEKDAY', payload: d })}
                      disabled={form.everyday}
                    >
                      <Text style={[styles.dayPillText, form.weekly.includes(d) && styles.dayPillTextOn]}>
                        {WEEKDAYS_SHORT[d]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={[styles.customSection, form.everyday && { opacity: 0.4 }]}>
                <View style={styles.customHeader}>
                  <Text style={styles.repeatSubLabel}>Custom dates</Text>
                  <Pressable onPress={() => { if (!form.everyday) setCalVisible(true); }}>
                    <Text style={[styles.addDateText, form.everyday && { opacity: 0.4 }]}>+ Add</Text>
                  </Pressable>
                </View>
                {form.customDates.length === 0 && (
                  <Text style={styles.noDates}>No dates added</Text>
                )}
                {form.customDates.map((ds, i) => {
                  const d = new Date(ds + 'T12:00');
                  return (
                    <View key={i} style={styles.customDateRow}>
                      <Text style={styles.customDateLabel}>{d.getDate()} {MONTHS_FULL[d.getMonth()]}, {d.getFullYear()}</Text>
                      <Pressable onPress={() => dispatch({ type: 'REMOVE_CUSTOM_DATE', payload: i })}>
                        <Text style={{ color: COLORS.red, fontSize: 14 }}>✕</Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {/* Edit mode delete */}
        {isEdit && (
          <Pressable style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>Delete Reminder</Text>
          </Pressable>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Calendar Bottom Sheet */}
      <BottomSheet
        visible={calVisible}
        onClose={() => setCalVisible(false)}
        title={`${MONTHS_FULL[calM]} ${calY}`}
      >
        {/* Calendar Nav */}
        <View style={styles.calNav}>
          <Pressable style={styles.calNavBtn} onPress={() => { if (calM === 0) { setCalM(11); setCalY(y => y - 1); } else setCalM(m => m - 1); }}>
            <Text style={{ color: '#fff', fontSize: 16 }}>‹</Text>
          </Pressable>
          <Text style={styles.calMonthLabel}>{MONTHS_FULL[calM]} {calY}</Text>
          <Pressable style={styles.calNavBtn} onPress={() => { if (calM === 11) { setCalM(0); setCalY(y => y + 1); } else setCalM(m => m + 1); }}>
            <Text style={{ color: '#fff', fontSize: 16 }}>›</Text>
          </Pressable>
        </View>

        {/* Day Headers */}
        <View style={styles.calGrid}>
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map((d, i) => (
            <Text key={i} style={styles.calDayHeader}>{d}</Text>
          ))}
          {Array.from({ length: firstDay }).map((_, i) => (
            <View key={`e${i}`} style={styles.calDay} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const ds = `${calY}-${String(calM + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = ds === calSel;
            const isToday = ds === today;
            return (
              <Pressable
                key={day}
                style={[styles.calDay, isSelected && styles.calDaySelected, isToday && !isSelected && styles.calDayToday]}
                onPress={() => {
                  setCalSel(ds);
                  dispatch({ type: 'SET_DATE', payload: ds });
                }}
              >
                <Text style={[styles.calDayText, isSelected && styles.calDayTextSelected, isToday && !isSelected && styles.calDayTextToday]}>
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.calActions}>
          <Pressable style={styles.calCancelBtn} onPress={() => setCalVisible(false)}>
            <Text style={styles.calCancelText}>Cancel</Text>
          </Pressable>
          <Pressable style={styles.calOkBtn} onPress={() => { dispatch({ type: 'SET_DATE', payload: calSel }); setCalVisible(false); }}>
            <Text style={styles.calOkText}>Confirm</Text>
          </Pressable>
        </View>
      </BottomSheet>

      <ConfirmModal
        visible={deleteModalVisible}
        heading="Delete Reminder"
        body="This reminder will be permanently deleted."
        okLabel="Delete"
        onOk={confirmDelete}
        onCancel={() => setDeleteModalVisible(false)}
      />
      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    height: 56, backgroundColor: '#f5f5f2',
  },
  cancelBtn: { padding: 6 },
  cancelText: { fontSize: 15, fontWeight: '600', color: '#8a8a8a' },
  titlePill: {
    flex: 1, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.72)', borderRadius: 16, paddingVertical: 9, paddingHorizontal: 18,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
  },
  titlePillText: { fontSize: 15, fontWeight: '600', color: '#3f3f3f' },
  saveBtn: {
    backgroundColor: COLORS.blk, borderRadius: 14, paddingHorizontal: 20, height: 42, minWidth: 64,
    alignItems: 'center', justifyContent: 'center',
  },
  saveText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  scrollContent: { gap: 14, padding: 18, paddingBottom: 110 },
  titleCard: { backgroundColor: 'transparent', paddingHorizontal: 4 },
  titleInput: { fontSize: 34, fontWeight: '600', letterSpacing: -0.03, lineHeight: 38, color: '#111', minHeight: 92, padding: 0 },
  titleErr: { fontSize: 12, color: COLORS.red, marginTop: 4 },
  dateCard: {
    backgroundColor: COLORS.blk, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  dateCardLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.1, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 5 },
  dateCardBig: { fontSize: 24, fontWeight: '700', letterSpacing: -0.02, color: '#fff', lineHeight: 1 },
  dateCardSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 5, fontWeight: '500' },
  dateCardArrow: { color: 'rgba(255,255,255,0.45)', fontSize: 18 },
  timeRow: {
    backgroundColor: COLORS.blk, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  timeRowLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.1, textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 5 },
  timeRowVal: { fontSize: 24, fontWeight: '700', letterSpacing: -0.02, color: '#fff', lineHeight: 1 },
  section: { backgroundColor: '#fff', borderRadius: 26, padding: 18, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '600', letterSpacing: -0.01, color: '#111' },
  priBtns: { flexDirection: 'row', gap: 10 },
  priBtn: { flex: 1, height: 42, borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  priDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: 'rgba(255,255,255,0.75)' },
  priBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  notifList: { gap: 6 },
  notifEmpty: { height: 44, alignItems: 'center', justifyContent: 'center' },
  notifEmptyText: { fontSize: 13, color: COLORS.sec },
  notifRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f2', borderRadius: 18, padding: 11, gap: 12, minHeight: 62 },
  notifIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#ebebea' },
  notifInfo: { flex: 1 },
  notifLabel: { fontSize: 14, fontWeight: '600', color: '#111' },
  notifTime: { fontSize: 12, color: '#888', fontWeight: '500' },
  notifDel: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#fff1f1', alignItems: 'center', justifyContent: 'center' },
  addNotifBtn: {
    width: '100%', height: 50, borderRadius: 18, borderWidth: 1.5, borderColor: '#d8d8d4',
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
  },
  addNotifText: { fontSize: 14, fontWeight: '600', color: '#5c5c5c' },
  repeatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  repeatBody: { marginTop: 10, gap: 14 },
  repeatRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  repeatLabel: { fontSize: 16, fontWeight: '500' },
  toggle: { width: 44, height: 26, borderRadius: 13, backgroundColor: '#C0C0C0', justifyContent: 'center', paddingHorizontal: 2 },
  toggleOn: { backgroundColor: COLORS.blk },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  toggleThumbOn: { alignSelf: 'flex-end' },
  weeklySection: { marginTop: 4 },
  repeatSubLabel: { fontSize: 13, fontWeight: '600', letterSpacing: 0.03, textTransform: 'uppercase', color: '#888', marginBottom: 10 },
  weekPills: { flexDirection: 'row', gap: 6 },
  dayPill: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.sur, alignItems: 'center', justifyContent: 'center' },
  dayPillOn: { backgroundColor: COLORS.blk },
  dayPillText: { fontSize: 13, fontWeight: '600', color: COLORS.blk },
  dayPillTextOn: { color: '#fff' },
  customSection: { marginTop: 4 },
  customHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  addDateText: { fontSize: 14, fontWeight: '600', color: COLORS.hc },
  noDates: { fontSize: 13, color: COLORS.sec, paddingVertical: 8 },
  customDateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  customDateLabel: { fontSize: 15, color: COLORS.blk },
  deleteBtn: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#e53935', borderRadius: 18, height: 54, alignItems: 'center', justifyContent: 'center' },
  deleteText: { fontSize: 15, fontWeight: '700', color: '#e53935' },
  calNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  calNavBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.blk, alignItems: 'center', justifyContent: 'center' },
  calMonthLabel: { fontSize: 16, fontWeight: '600' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12 },
  calDayHeader: { width: `${100/7}%`, textAlign: 'center', fontSize: 12, fontWeight: '600', color: COLORS.sec, paddingVertical: 6 },
  calDay: { width: `${100/7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  calDayText: { fontSize: 14, fontWeight: '600', color: COLORS.blk },
  calDayTextSelected: { color: '#fff' },
  calDayTextToday: { color: COLORS.hc },
  calDaySelected: { backgroundColor: COLORS.blk, borderRadius: 20 },
  calDayToday: {},
  calActions: { flexDirection: 'row', gap: 10, padding: 16 },
  calCancelBtn: { flex: 1, height: 44, borderWidth: 1.5, borderColor: COLORS.div, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  calCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.sec },
  calOkBtn: { flex: 1, height: 44, backgroundColor: COLORS.blk, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  calOkText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});