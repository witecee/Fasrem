import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import { ConfirmModal } from '../components/ConfirmModal';
import Toast from '../components/Toast';

export default function DataScreen() {
  const navigation = useNavigation<any>();
  const clearAllData = useAppStore(s => s.clearAllData);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  const handleDelete = () => setConfirmVisible(true);

  const confirmDelete = () => {
    clearAllData();
    setConfirmVisible(false);
    showToast('All data cleared');
    setTimeout(() => navigation.goBack(), 500);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Data</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.info}>
              <Text style={styles.label}>Clear all</Text>
              <Text style={styles.desc}>Delete all your data from the app including reminders, notes and files.</Text>
            </View>
            <Pressable style={styles.deleteBtn} onPress={handleDelete}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <ConfirmModal
        visible={confirmVisible}
        heading="Are you sure?"
        body="You will lose all your data. Reminders, notes, files, pages, etc."
        okLabel="Delete"
        onOk={confirmDelete}
        onCancel={() => setConfirmVisible(false)}
      />
      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  info: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  desc: { fontSize: 13, color: COLORS.sec, lineHeight: 20 },
  deleteBtn: { backgroundColor: COLORS.red, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  deleteText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});