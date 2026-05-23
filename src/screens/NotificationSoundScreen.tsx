import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, TONEG_OPTIONS } from '../constants';
import { useAppStore } from '../store';
import Toast from '../components/Toast';

export default function NotificationSoundScreen() {
  const navigation = useNavigation<any>();
  const sett = useAppStore(s => s.sett);
  const updateSettings = useAppStore(s => s.updateSettings);
  const [toneIdx, setToneIdx] = useState(() =>
    Math.max(0, TONEG_OPTIONS.indexOf(sett.tone || 'System Default'))
  );
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  const cycleTone = () => {
    const next = (toneIdx + 1) % TONEG_OPTIONS.length;
    setToneIdx(next);
    updateSettings({ tone: TONEG_OPTIONS[next] });
    showToast(`Sound: ${TONEG_OPTIONS[next]}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Notification sound</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.label}>Notification Tone</Text>
            <Text style={styles.desc}>Assign a unique sound to different types of notifications for easy identification</Text>
          </View>
          <Pressable style={styles.toneBtn} onPress={cycleTone}>
            <Text style={styles.toneLabel}>{TONEG_OPTIONS[toneIdx]}</Text>
            <Text style={{ color: COLORS.sec, fontSize: 14 }}>→</Text>
          </Pressable>
        </View>
      </View>
      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  content: { padding: 16 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, paddingVertical: 20 },
  info: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  desc: { fontSize: 13, color: COLORS.sec, lineHeight: 20 },
  toneBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.div,
    borderRadius: 20, height: 36, paddingHorizontal: 12, flexShrink: 0,
  },
  toneLabel: { fontSize: 14, fontWeight: '500' },
});