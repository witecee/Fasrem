import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import Avatar from '../components/Avatar';

const SECTIONS = [
  { title: 'Account', rows: [{ label: 'Profile', icon: '👤', route: 'Profile' }] },
  { title: 'Notifications', rows: [
    { label: 'Activity', icon: '🔔', route: 'Activity' },
    { label: 'Notification sound', icon: '🔊', route: 'NotificationSound' },
  ]},
  { title: 'Privacy', rows: [
    { label: 'Data', icon: '💾', route: 'Data' },
    { label: 'Passwords', icon: '🔐', route: 'Password' },
  ]},
  { title: 'About us', rows: [
    { label: 'Version', icon: 'ℹ️', route: 'AppVersion' },
    { label: 'Privacy policy', icon: '📜', route: 'PrivacyPolicy' },
  ]},
  { title: 'Switch account', rows: [{ label: 'Switch account', icon: '🔄', route: null, red: false }] },
];

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const user = useAppStore(s => s.getCurrentUser());
  const logout = useAppStore(s => s.logout);
  const addInboxItem = useAppStore(s => s.addInboxItem);

  const handleLogout = () => {
    logout();
    addInboxItem('Logged out');
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }}>
        <Pressable style={styles.userRow} onPress={() => navigation.navigate('Profile')}>
          <Avatar name={user?.name || ''} avatarUrl={user?.avatarUrl} size={40} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.userName}>{user?.name || ''}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
          </View>
        </Pressable>

        {SECTIONS.map((section, si) => (
          <View key={si}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.card}>
              {section.rows.map((row, ri) => (
                <Pressable
                  key={ri}
                  style={[styles.row, ri < section.rows.length - 1 && styles.rowBorder]}
                  onPress={() => row.route && navigation.navigate(row.route)}
                >
                  <Text style={styles.rowLabel}>{row.label}</Text>
                  <Text style={{ fontSize: 16, color: COLORS.sec }}>→</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.logoutSection}>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.sur },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52, backgroundColor: COLORS.sur },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  userRow: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: COLORS.sur },
  userName: { fontSize: 16, fontWeight: '700', letterSpacing: 0.01 },
  userEmail: { fontSize: 13, color: COLORS.sec },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: COLORS.sec, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 7, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 52 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.div },
  rowLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: COLORS.blk },
  logoutSection: { paddingHorizontal: 16, paddingTop: 14 },
  logoutBtn: { height: 52, backgroundColor: '#fff', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontSize: 16, fontWeight: '500', color: COLORS.red },
});