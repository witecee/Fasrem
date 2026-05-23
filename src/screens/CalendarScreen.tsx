import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Pressable, ScrollView, StyleSheet, Dimensions, FlatList, Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, MONTHS_FULL, WEEKDAYS_SHORT } from '../constants';
import { useAppStore } from '../store';
import { CalendarEvent, Reminder } from '../types';
import { todayStr, tomStr, fmt12, localDateStr } from '../utils';
import EventCard from '../components/EventCard';
import Avatar from '../components/Avatar';
import BottomSheet from '../components/BottomSheet';
import Toast from '../components/Toast';

const { width: W } = Dimensions.get('window');

export default function CalendarScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const user = useAppStore(s => s.getCurrentUser());
  const events = useAppStore(s => s.events);
  const reminders = useAppStore(s => s.reminders);
  const inbox = useAppStore(s => s.inbox);
  const addEvent = useAppStore(s => s.addEvent);
  const deleteEvent = useAppStore(s => s.deleteEvent);
  const updateEvent = useAppStore(s => s.updateEvent);

  const today = todayStr();
  const now = new Date();
  const [calY, setCalY] = useState(now.getFullYear());
  const [calM, setCalM] = useState(now.getMonth());
  const [selDate, setSelDate] = useState(today);
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [evCtxVisible, setEvCtxVisible] = useState(false);
  const [ctxEvent, setCtxEvent] = useState<CalendarEvent | null>(null);
  const [addType, setAddType] = useState<'reminder' | 'event'>('reminder');
  const [addDate, setAddDate] = useState(today);
  const [addTime, setAddTime] = useState<string | null>('09:00');
  const [eventColor] = useState('#FF8E90');
  const [evTitle, setEvTitle] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setToastVisible(true);
  };

  const daysInMonth = new Date(calY, calM + 1, 0).getDate();
  const firstDayOfWeek = new Date(calY, calM, 1).getDay();
  const calDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const todayDate = localDateStr();

  const getEventsForDate = (ds: string): CalendarEvent[] => {
    return events.filter(ev => {
      if (ev.date === ds && !ev.done) return true;
      if (ev.repeat?.everyday && ds >= ds && !ev.done) return true;
      if (ev.repeat?.weekly && ev.repeat.weekly.length > 0 && ds >= todayDate) {
        const d = new Date(ds + 'T12:00');
        const uiIndex = (d.getDay() + 6) % 7;
        if (ev.repeat.weekly.includes(uiIndex)) return true;
      }
      return false;
    });
  };

  const getRemindersForDate = (ds: string): Reminder[] => {
    return reminders.filter(r => {
      if (r.done) return false;
      if (r.date === ds) return true;
      if (r.repeat?.everyday) return true;
      if (r.repeat?.weekly && r.repeat.weekly.length > 0) {
        const d = new Date(ds + 'T12:00');
        const uiIndex = (d.getDay() + 6) % 7;
        return r.repeat.weekly.includes(uiIndex);
      }
      return false;
    });
  };

  const dayItems = getEventsForDate(selDate);
  const dayReminders = getRemindersForDate(selDate);

  const prevMonth = () => {
    if (calM === 0) { setCalM(11); setCalY(y => y - 1); }
    else setCalM(m => m - 1);
  };

  const nextMonth = () => {
    if (calM === 11) { setCalM(0); setCalY(y => y + 1); }
    else setCalM(m => m + 1);
  };

  const openEvCtx = (ev: CalendarEvent) => {
    setCtxEvent(ev);
    setEvCtxVisible(true);
  };

  const handleDeleteEvent = () => {
    if (!ctxEvent) return;
    deleteEvent(ctxEvent.id);
    setEvCtxVisible(false);
    showToast('Event deleted');
  };

  const handleEditEvent = () => {
    if (!ctxEvent) return;
    setAddType('event');
    setAddDate(ctxEvent.date);
    setAddTime(ctxEvent.time || '09:00');
    setEvTitle(ctxEvent.title);
    setAddType('reminder');
    setEvCtxVisible(false);
    navigation.navigate('Add');
  };

  const getDayStyle = (day: number) => {
    const ds = `${calY}-${String(calM + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = ds === todayDate;
    const isSelected = ds === selDate;
    const hasEvents = getEventsForDate(ds).length > 0;

    return { isToday, isSelected, hasEvents, ds };
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Avatar name={user?.name || ''} avatarUrl={user?.avatarUrl} size={36} onPress={() => navigation.navigate('Settings')} />
          <Text style={styles.userName} onPress={() => navigation.navigate('Settings')}>{user?.name || ''}</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Search')}>
            <Text style={{ fontSize: 22 }}>🔍</Text>
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Inbox')}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
            {inbox.some(i => i.unread) && <View style={styles.bellDot} />}
          </Pressable>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {/* Heading */}
        <View style={styles.calHeading}>
          <Text style={styles.calTitle}>Calendar</Text>
          <Pressable style={styles.todayBtn} onPress={() => { setCalY(now.getFullYear()); setCalM(now.getMonth()); setSelDate(todayDate); }}>
            <View style={styles.todayDot} />
            <Text style={styles.todayBtnText}>Today</Text>
          </Pressable>
        </View>

        {/* Mini Calendar */}
        <View style={styles.miniCal}>
          <View style={styles.mcHeader}>
            <Text style={styles.mcTitle}>{MONTHS_FULL[calM]} {calY}</Text>
            <View style={styles.mcNav}>
              <Pressable style={styles.mcNavBtn} onPress={prevMonth}>
                <Text style={{ color: '#fff', fontSize: 14 }}>‹</Text>
              </Pressable>
              <Pressable style={styles.mcNavBtn} onPress={nextMonth}>
                <Text style={{ color: '#fff', fontSize: 14 }}>›</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.mcGrid}>
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <Text key={i} style={styles.mcDayHeader}>{d}</Text>
            ))}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.mcDay} />
            ))}
            {calDays.map(day => {
              const { isToday, isSelected, hasEvents, ds } = getDayStyle(day);
              return (
                <Pressable
                  key={day}
                  style={[
                    styles.mcDay,
                    isToday && styles.mcDayToday,
                    isSelected && !isToday && [styles.mcDaySelected, hasEvents && { backgroundColor: getEventsForDate(ds)[0]?.color }],
                  ]}
                  onPress={() => setSelDate(ds)}
                >
                  <Text style={[styles.mcDayText, isToday && styles.mcDayTextToday, isSelected && styles.mcDayTextSelected]}>
                    {day}
                  </Text>
                  {hasEvents && !isSelected && (
                    <View style={[styles.eventDot, { backgroundColor: isToday ? COLORS.blk : getEventsForDate(ds)[0]?.color }]} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Events Section */}
        <View style={styles.secHdr}>
          <Text style={styles.secTitle}>Events</Text>
          <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Add')}>
            <Text style={{ fontSize: 25 }}>+</Text>
          </Pressable>
        </View>

        {/* Date Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
          {calDays.slice(0, 14).map(day => {
            const ds = `${calY}-${String(calM + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const evs = getEventsForDate(ds);
            if (evs.length === 0) return null;
            const d = new Date(ds + 'T12:00');
            const isSelected = ds === selDate;
            return (
              <Pressable
                key={day}
                style={[
                  styles.datePill,
                  isSelected && { backgroundColor: evs[0]?.color || '#FF8E90' },
                ]}
                onPress={() => setSelDate(ds)}
              >
                <Text style={[styles.datePillDay, isSelected && styles.datePillDaySelected]}>
                  {WEEKDAYS_SHORT[d.getDay()].slice(0, 3)}
                </Text>
                <Text style={[styles.datePillNum, isSelected && styles.datePillNumSelected]}>
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Event Cards */}
        <View style={styles.eventsList}>
          {dayItems.length === 0 && dayReminders.length === 0 ? (
            <Text style={styles.noEvents}>No events for this day</Text>
          ) : (
            <>
              {dayItems.map(ev => (
                <EventCard key={ev.id} event={ev} onPress={() => openEvCtx(ev)} />
              ))}
              {dayReminders.map(r => (
                <View key={r.id} style={styles.reminderPill}>
                  <Text style={styles.reminderPillText} numberOfLines={1}>{r.title}</Text>
                </View>
              ))}
            </>
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Event Context Sheet */}
      <BottomSheet
        visible={evCtxVisible}
        onClose={() => setEvCtxVisible(false)}
        title="Event"
      >
        {ctxEvent && (
          <View style={styles.ctxPreview}>
            <View style={[styles.ctxPrevCard, { backgroundColor: ctxEvent.color || '#FF8E90' }]}>
              <Text style={styles.ctxPrevTitle} numberOfLines={2}>{ctxEvent.title}</Text>
            </View>
          </View>
        )}
        <Pressable style={styles.ctxRow} onPress={handleEditEvent}>
          <Text style={styles.ctxRowIcon}>✏️</Text>
          <Text style={styles.ctxRowText}>Edit</Text>
        </Pressable>
        <Pressable style={styles.ctxRow} onPress={handleDeleteEvent}>
          <Text style={styles.ctxRowIcon}>🗑️</Text>
          <Text style={[styles.ctxRowText, { color: COLORS.red }]}>Delete</Text>
        </Pressable>
        <View style={{ height: 16 }} />
      </BottomSheet>

      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 56, paddingTop: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 14, fontWeight: '600', letterSpacing: 0.01 },
  bellDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.red },
  calHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingBottom: 12 },
  calTitle: { fontSize: 20, fontWeight: '600', color: COLORS.blk },
  todayBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  todayDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: COLORS.blk },
  todayBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.blk },
  miniCal: { backgroundColor: COLORS.blk, borderRadius: 16, margin: 16, padding: 16 },
  mcHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  mcTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  mcNav: { flexDirection: 'row', gap: 8 },
  mcNavBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  mcGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  mcDayHeader: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.35)', paddingVertical: 6 },
  mcDay: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  mcDayText: { fontSize: 14, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },
  mcDayTextToday: { color: COLORS.ch, fontWeight: '700' },
  mcDayTextSelected: { color: COLORS.blk, fontWeight: '600' },
  mcDayToday: { backgroundColor: COLORS.ch, borderRadius: 20 },
  mcDaySelected: { backgroundColor: '#fff', borderRadius: 20 },
  eventDot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', bottom: 4 },
  secHdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 8 },
  secTitle: { fontSize: 24, fontWeight: '600' },
  dateScroll: { paddingHorizontal: 16, marginTop: 8, marginBottom: 4 },
  datePill: { width: 54, height: 74, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 4, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  datePillDay: { fontSize: 12, fontWeight: '500', opacity: 0.5, letterSpacing: 0.03 },
  datePillDaySelected: { opacity: 0.65, color: '#fff' },
  datePillNum: { fontSize: 12, fontWeight: '600', marginTop: 6 },
  datePillNumSelected: { color: '#fff' },
  eventsList: { paddingHorizontal: 16, paddingTop: 8, gap: 2 },
  noEvents: { textAlign: 'center', padding: 24, fontSize: 14, color: COLORS.sec },
  reminderPill: { minHeight: 52, backgroundColor: COLORS.blk, borderRadius: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  reminderPillText: { fontSize: 14, fontWeight: '500', color: '#fff' },
  ctxPreview: { margin: 16, marginTop: 0 },
  ctxPrevCard: { borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctxPrevTitle: { flex: 1, fontSize: 16, fontWeight: '500', color: '#fff' },
  ctxRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: COLORS.div },
  ctxRowIcon: { fontSize: 18 },
  ctxRowText: { fontSize: 16, fontWeight: '500', color: COLORS.blk },
});