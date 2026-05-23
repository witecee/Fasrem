import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import { Reminder, TabType } from '../types';
import { todayStr, tomStr } from '../utils';
import ReminderCard from '../components/ReminderCard';
import BottomSheet from '../components/BottomSheet';
import Toast from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

const TABS: TabType[] = ['All', 'Today', 'Tomorrow', 'Done'];

export default function RemindersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const reminders = useAppStore(s => s.reminders);
  const markDone = useAppStore(s => s.markDone);
  const deleteReminder = useAppStore(s => s.deleteReminder);
  const addReminder = useAppStore(s => s.addReminder);
  const [rTab, setRTab] = useState<TabType>('Today');
  const [ctxVisible, setCtxVisible] = useState(false);
  const [ctxReminder, setCtxReminder] = useState<Reminder | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const today = todayStr();
  const tomorrow = tomStr();

  const filterR = (tab: TabType) => {
    if (tab === 'Today') return reminders.filter(r => !r.done && r.date === today);
    if (tab === 'Tomorrow') return reminders.filter(r => !r.done && r.date === tomorrow);
    if (tab === 'Done') return reminders.filter(r => r.done);
    return reminders.filter(r => !r.done);
  };

  const filtered = filterR(rTab);

  useFocusEffect(useCallback(() => {}, []));

  const openCtx = (r: Reminder) => {
    setCtxReminder(r);
    setCtxVisible(true);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setToastVisible(true);
  };

  const handleDelete = () => setDeleteModalVisible(true);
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

  const handleRepeatTomorrow = () => {
    if (!ctxReminder) return;
    addReminder({
      ...ctxReminder,
      date: tomorrow,
      done: false,
      expanded: false,
    });
    setCtxVisible(false);
    showToast('Reminder repeated for tomorrow');
  };

  const getBadgeText = (r: Reminder) => {
    if (r.date === today) {
      if (r.time) {
        const [hh, mm] = r.time.split(':').map(Number);
        const ap = hh >= 12 ? 'pm' : 'am';
        const h = hh % 12 || 12;
        return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
      }
      return 'Today';
    }
    const d = new Date(r.date + 'T12:00');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Reminders</Text>
        <Pressable style={styles.addBtn} onPress={() => navigation.navigate('Add')}>
          <Text style={{ fontSize: 25 }}>+</Text>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        {TABS.map(t => (
          <Pressable key={t} style={[styles.tab, rTab === t && styles.tabActive]} onPress={() => setRTab(t)}>
            <Text style={[styles.tabText, rTab === t && styles.tabTextActive]}>{t}</Text>
            {rTab === t && <View style={styles.tabUnderline} />}
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ReminderCard reminder={item} onPress={() => openCtx(item)} onLongPress={() => openCtx(item)} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {rTab === 'Today' ? 'No reminders for today'
                : rTab === 'Tomorrow' ? 'No reminders for tomorrow'
                : rTab === 'Done' ? 'No completed reminders'
                : 'No reminders'}
            </Text>
          </View>
        }
      />

      <Pressable style={styles.addBar} onPress={() => navigation.navigate('Add')}>
        <Text style={styles.addBarText}>Add a Reminder</Text>
        <Text style={{ fontSize: 20, color: '#fff' }}>+</Text>
      </Pressable>

      <BottomSheet visible={ctxVisible} onClose={() => setCtxVisible(false)} title="Reminder">
        {ctxReminder && (
          <View style={styles.ctxPreview}>
            <View style={[styles.ctxPrevCard, { backgroundColor: getPriorityColor(ctxReminder.priority) }]}>
              <Text style={styles.ctxPrevTitle}>{ctxReminder.title}</Text>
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

function getPriorityColor(p: string) {
  if (p === 'HIGH') return COLORS.hc;
  if (p === 'MEDIUM') return COLORS.mc;
  return COLORS.lc;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52, gap: 4 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '600', flex: 1, textAlign: 'center' },
  addBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, gap: 14 },
  tab: { paddingBottom: 4, position: 'relative' },
  tabText: { fontSize: 16, color: COLORS.sec },
  tabTextActive: { fontWeight: '600', color: COLORS.blk },
  tabUnderline: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, backgroundColor: COLORS.blk, borderRadius: 1 },
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },
  empty: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 14, color: COLORS.sec },
  addBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 72, backgroundColor: COLORS.blk, borderRadius: 20,
    margin: 16, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 24, gap: 10,
  },
  addBarText: { flex: 1, fontSize: 16, fontWeight: '500', color: '#fff' },
  ctxPreview: { margin: 16, marginTop: 0 },
  ctxPrevCard: { borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  ctxPrevTitle: { flex: 1, fontSize: 16, fontWeight: '500', color: '#fff' },
  ctxPrevBadge: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 10, height: 28, alignItems: 'center', justifyContent: 'center' },
  ctxPrevBadgeText: { fontSize: 14, fontWeight: '600', color: COLORS.blk },
  ctxRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: COLORS.div },
  ctxRowIcon: { fontSize: 18 },
  ctxRowText: { fontSize: 16, fontWeight: '500', color: COLORS.blk },
});