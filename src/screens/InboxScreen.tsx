import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';

export default function InboxScreen() {
  const navigation = useNavigation<any>();
  const inbox = useAppStore(s => s.inbox);
  const markInboxRead = useAppStore(s => s.markInboxRead);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Inbox</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }}>
        {inbox.length === 0 ? (
          <View style={styles.empty}><Text style={styles.emptyText}>No notifications yet</Text></View>
        ) : (
          inbox.map((item, i) => (
            <Pressable
              key={i}
              style={styles.pill}
              onPress={() => markInboxRead(i)}
            >
              <Text style={styles.pillIcon}>📬</Text>
              <Text style={styles.pillText}>{item.text}</Text>
              {item.unread && <View style={styles.unreadDot} />}
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  pill: {
    minHeight: 52, backgroundColor: COLORS.blk, borderRadius: 12,
    marginHorizontal: 16, marginVertical: 6, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  pillIcon: { fontSize: 18 },
  pillText: { flex: 1, fontSize: 14, fontWeight: '500', color: '#fff', lineHeight: 20 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.red, borderWidth: 1.5, borderColor: '#fff' },
  empty: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 14, color: COLORS.sec },
});