import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, Pressable, ScrollView, StyleSheet, Dimensions, FlatList, RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, GREETINGS, MONTHS_SHORT } from '../constants';
import { useAppStore } from '../store';
import { Reminder, TabType } from '../types';
import { fmt12, todayStr, tomStr, sortReminders } from '../utils';
import ReminderCard from '../components/ReminderCard';
import Avatar from '../components/Avatar';
import BottomSheet from '../components/BottomSheet';
import Toast from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

const { width: W } = Dimensions.get('window');

const TABS: TabType[] = ['All', 'Today', 'Tomorrow', 'Done'];

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const user = useAppStore(s => s.getCurrentUser());
  const reminders = useAppStore(s => s.reminders);
  const inbox = useAppStore(s => s.inbox);
  const processRecurringReminders = useAppStore(s => s.processRecurringReminders);
  const markDone = useAppStore(s => s.markDone);
  const updateReminder = useAppStore(s => s.updateReminder);
  const deleteReminder = useAppStore(s => s.deleteReminder);
  const addInboxItem = useAppStore(s => s.addInboxItem);

  const [hTab, setHTab] = useState<TabType>('Today');
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [ctxVisible, setCtxVisible] = useState(false);
  const [ctxReminder, setCtxReminder] = useState<Reminder | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [clockTime, setClockTime] = useState('');
  const [clockDate, setClockDate] = useState('');
  const [greetIdx, setGreetIdx] = useState(0);
  const [greetName, setGreetName] = useState('');
  const greetTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const today = todayStr();
  const tomorrow = tomStr();

  const filterReminders = useCallback(
    (tab: TabType) => {
      const active = reminders.filter(r => !r.done);
      if (tab === 'Today') return reminders.filter(r => !r.done && r.date === today);
      if (tab === 'Tomorrow') return reminders.filter(r => !r.done && r.date === tomorrow);
      if (tab === 'Done') return reminders.filter(r => r.done);
      return active;
    },
    [reminders, today, tomorrow]
  );

  const filtered = filterReminders(hTab);

  const todayCount = reminders.filter(r => !r.done && r.date === today).length;

  useEffect(() => {
    processRecurringReminders();
    const interval = setInterval(() => {
      const n = new Date();
      const h = n.getHours();
      const m = n.getMinutes();
      setClockTime(fmt12(h, m));
      const wd = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      setClockDate(`${wd[n.getDay()].slice(0, 3)}, ${MONTHS_SHORT[n.getMonth()]} ${n.getDate()}`);
      setGreetName(user?.workspace?.trim() || user?.name?.trim() || '');
    }, 1000);

    greetTimer.current = setInterval(() => {
      setGreetIdx(i => (i + 1) % GREETINGS.length);
    }, 8000);

    return () => {
      clearInterval(interval);
      if (greetTimer.current) clearInterval(greetTimer.current);
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      processRecurringReminders();
      useAppStore.setState({}); // force re-render
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    processRecurringReminders();
    setRefreshing(false);
  }, []);

  const openCtx = (r: Reminder) => {
    setCtxReminder(r);
    setCtxVisible(true);
  };

  const handleMarkDone = () => {
    if (!ctxReminder) return;
    markDone(ctxReminder.id);
    setCtxVisible(false);
    showToast('Reminder completed!');
  };

  const handleRepeatTomorrow = () => {
    if (!ctxReminder) return;
    const newRem: Omit<Reminder, 'id' | 'createdAt'> = {
      ...ctxReminder,
      date: tomStr(),
      done: false,
      expanded: false,
    };
    useAppStore.getState().addReminder(newRem);
    setCtxVisible(false);
    showToast('Reminder repeated for tomorrow');
  };

  const handleDelete = () => {
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (!ctxReminder) return;
    deleteReminder(ctxReminder.id);
    setCtxVisible(false);
    setDeleteModalVisible(false);
    showToast('Reminder deleted');
  };

  const handleEdit = () => {
    if (!ctxReminder) return;
    setCtxVisible(false);
    navigation.navigate('Add', { editReminder: ctxReminder });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setToastVisible(true);
  };

  const getBadgeText = (r: Reminder): string => {
    if (r.date === today) {
      if (r.time) return fmt12(parseInt(r.time.split(':')[0]), parseInt(r.time.split(':')[1]));
      return 'Today';
    }
    const d = new Date(r.date + 'T12:00');
    return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Avatar name={user?.name || ''} avatarUrl={user?.avatarUrl} size={36} onPress={() => navigation.navigate('Settings')} />
          <Text style={styles.userName} onPress={() => navigation.navigate('Settings')}>
            {user?.name || ''}
          </Text>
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

      {/* Hero Card */}
      <Pressable style={styles.hero} onPress={() => navigation.navigate('Reminders')}>
        <View style={styles.heroTop}>
          <Text style={styles.greetingWord}>{GREETINGS[greetIdx]}</Text>
          <Text style={styles.greetingName}>
            {greetName.length > 4 ? greetName.slice(0, 4) + '..' : greetName}
          </Text>
        </View>
        <View style={styles.heroBottom}>
          <View>
            <Text style={styles.clockText}>{clockTime}</Text>
            <Text style={styles.dateText}>{clockDate}</Text>
          </View>
          <Pressable
            style={styles.ctaBtn}
            onPress={e => {
              e.stopPropagation();
              navigation.navigate('Reminders');
            }}
          >
            <Text style={styles.ctaText}>
              {todayCount === 0 ? 'No Reminders' : `${todayCount} Reminder${todayCount > 1 ? 's' : ''}`}
            </Text>
            <Text style={{ color: '#fff', fontSize: 12 }}>→</Text>
          </Pressable>
        </View>
      </Pressable>

      {/* Section Header */}
      <View style={styles.secHdr}>
        <Text style={styles.secTitle}>Reminders</Text>
        <Pressable style={styles.iconBtn} onPress={() => navigation.navigate('Add')}>
          <Text style={{ fontSize: 25 }}>+</Text>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map(t => (
          <Pressable
            key={t}
            style={[styles.tab, hTab === t && styles.tabActive]}
            onPress={() => setHTab(t)}
          >
            <Text style={[styles.tabText, hTab === t && styles.tabTextActive]}>{t}</Text>
            {hTab === t && <View style={styles.tabUnderline} />}
          </Pressable>
        ))}
      </View>

      {/* Reminder List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ReminderCard
            reminder={item}
            onPress={() => openCtx(item)}
            onLongPress={() => openCtx(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {hTab === 'Today' ? 'No reminders for today'
                : hTab === 'Tomorrow' ? 'No reminders for tomorrow'
                : hTab === 'Done' ? 'No completed reminders'
                : 'No reminders'}
            </Text>
          </View>
        }
      />

      {/* Context Bottom Sheet */}
      <BottomSheet
        visible={ctxVisible}
        onClose={() => setCtxVisible(false)}
        title="Reminder"
      >
        {ctxReminder && (
          <View style={styles.ctxPreview}>
            <View style={[styles.ctxPrevCard, { backgroundColor: getPriorityColor(ctxReminder.priority) }]}>
              <Text style={styles.ctxPrevTitle} numberOfLines={2}>{ctxReminder.title}</Text>
              <View style={styles.ctxPrevBadge}>
                <Text style={styles.ctxPrevBadgeText}>{getBadgeText(ctxReminder)}</Text>
              </View>
            </View>
          </View>
        )}
        <Pressable style={styles.ctxRow} onPress={handleEdit}>
          <Text style={styles.ctxRowIcon}>✏️</Text>
          <Text style={styles.ctxRowText}>Edit</Text>
        </Pressable>
        <Pressable style={styles.ctxRow} onPress={handleRepeatTomorrow}>
          <Text style={styles.ctxRowIcon}>🔁</Text>
          <Text style={styles.ctxRowText}>Repeat for tomorrow</Text>
        </Pressable>
        <Pressable style={styles.ctxRow} onPress={handleDelete}>
          <Text style={styles.ctxRowIcon}>🗑️</Text>
          <Text style={[styles.ctxRowText, { color: COLORS.red }]}>Delete</Text>
        </Pressable>
        <View style={{ height: 16 }} />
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
    </View>
  );
}

function getPriorityColor(p: string): string {
  if (p === 'HIGH') return COLORS.hc;
  if (p === 'MEDIUM') return COLORS.mc;
  return COLORS.lc;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    paddingTop: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 14, fontWeight: '600', letterSpacing: 0.01 },
  bellDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.red },
  hero: {
    margin: 8,
    height: 172,
    borderRadius: 20,
    backgroundColor: COLORS.ch,
    overflow: 'hidden',
    padding: 14,
    justifyContent: 'space-between',
  },
  heroTop: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  greetingWord: { fontFamily: 'serif', fontSize: 20, color: COLORS.blk },
  greetingName: { fontSize: 20, fontWeight: '600', color: COLORS.blk },
  heroBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clockText: { fontSize: 36, fontWeight: '700', letterSpacing: 0.05, lineHeight: 1 },
  dateText: { fontSize: 16, fontWeight: '500', marginTop: 4 },
  ctaBtn: {
    backgroundColor: COLORS.blk,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ctaText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  secHdr: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  secTitle: { fontSize: 24, fontWeight: '600', letterSpacing: 0.01 },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 4, gap: 14 },
  tab: { paddingBottom: 4, position: 'relative' },
  tabText: { fontSize: 16, color: COLORS.sec },
  tabActive: {},
  tabTextActive: { fontWeight: '600', color: COLORS.blk },
  tabUnderline: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: COLORS.blk, borderRadius: 1 },
  list: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 120 },
  empty: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 14, color: COLORS.sec },
  ctxPreview: { margin: 16, marginTop: 0 },
  ctxPrevCard: { borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctxPrevTitle: { flex: 1, fontSize: 16, fontWeight: '500', color: '#fff' },
  ctxPrevBadge: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 10, height: 28, alignItems: 'center', justifyContent: 'center' },
  ctxPrevBadgeText: { fontSize: 14, fontWeight: '600', color: COLORS.blk },
  ctxRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: COLORS.div },
  ctxRowIcon: { fontSize: 18 },
  ctxRowText: { fontSize: 16, fontWeight: '500', color: COLORS.blk },
});