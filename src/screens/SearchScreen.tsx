import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import ReminderCard from '../components/ReminderCard';
import Avatar from '../components/Avatar';

export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const reminders = useAppStore(s => s.reminders);
  const user = useAppStore(s => s.getCurrentUser());
  const inbox = useAppStore(s => s.inbox);
  const [query, setQuery] = useState('');

  const hits = query.trim()
    ? reminders.filter(r => r.title.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <View style={styles.searchBar}>
          <Text style={{ fontSize: 18, color: COLORS.sec }}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search reminders..."
            placeholderTextColor="#C0C0C0"
            autoFocus
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={hits}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ReminderCard reminder={item} onPress={() => {}} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          query.length > 0 ? (
            <View style={styles.empty}><Text style={styles.emptyText}>No results found</Text></View>
          ) : (
            <View style={styles.empty}><Text style={styles.emptyText}>Search reminders...</Text></View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 56, gap: 4 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flex: 1, height: 44, backgroundColor: COLORS.sur, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8,
    borderWidth: 1.5, borderColor: COLORS.div,
  },
  searchInput: { flex: 1, fontSize: 16, color: COLORS.blk },
  clearBtn: { fontSize: 14, color: COLORS.sec },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  empty: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 14, color: COLORS.sec },
});