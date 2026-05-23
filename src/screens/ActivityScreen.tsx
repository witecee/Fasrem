import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import Toast from '../components/Toast';

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <Pressable onPress={onToggle}>
      <View style={[styles.toggle, value && styles.toggleOn]}>
        <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
      </View>
    </Pressable>
  );
}

export default function ActivityScreen() {
  const navigation = useNavigation<any>();
  const sett = useAppStore(s => s.sett);
  const updateSettings = useAppStore(s => s.updateSettings);
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Activity</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }}>
        <View style={styles.row}>
          <View style={styles.toggleWrap}>
            <Toggle
              value={sett.quiet}
              onToggle={() => updateSettings({ quiet: !sett.quiet })}
            />
          </View>
          <View style={styles.rowInfo}>
            <Text style={styles.rowLabel}>Quiet Hours</Text>
            <Text style={styles.rowDesc}>Set specific times when notifications are muted.</Text>
            {sett.quiet && (
              <View style={styles.quietTimes}>
                <Pressable style={styles.quietPill} onPress={() => showToast(`Quiet from: ${sett.qFrom}`)}>
                  <Text style={styles.quietPillText}>From {sett.qFrom}</Text>
                </Pressable>
                <Pressable style={styles.quietPill} onPress={() => showToast(`Quiet to: ${sett.qTo}`)}>
                  <Text style={styles.quietPillText}>To {sett.qTo}</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        <View style={styles.row}>
          <Toggle
            value={sett.snooze}
            onToggle={() => updateSettings({ snooze: !sett.snooze })}
          />
          <View style={styles.rowInfo}>
            <Text style={styles.rowLabel}>Snooze</Text>
            <Text style={styles.rowDesc}>Mute all push notifications to avoid disturbances.</Text>
          </View>
        </View>
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  row: { flexDirection: 'row', padding: 16, gap: 14, borderBottomWidth: 1, borderBottomColor: COLORS.div },
  toggleWrap: { paddingTop: 4 },
  toggle: { width: 44, height: 26, borderRadius: 13, backgroundColor: '#C0C0C0', justifyContent: 'center', paddingHorizontal: 2 },
  toggleOn: { backgroundColor: COLORS.blk },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff' },
  toggleThumbOn: { alignSelf: 'flex-end' },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  rowDesc: { fontSize: 13, color: COLORS.sec, lineHeight: 20 },
  quietTimes: { flexDirection: 'row', gap: 10, marginTop: 10 },
  quietPill: { borderWidth: 1, borderColor: COLORS.div, borderRadius: 20, paddingHorizontal: 12, height: 34, alignItems: 'center', justifyContent: 'center' },
  quietPillText: { fontSize: 13, fontWeight: '500' },
});