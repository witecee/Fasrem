import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import Avatar from '../components/Avatar';
import Toast from '../components/Toast';
import { isEmail } from '../utils';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const user = useAppStore(s => s.getCurrentUser());
  const saveUser = useAppStore(s => s.saveUser);

  const [name, setName] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [err, setErr] = useState('');
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setWorkspace(user.workspace || '');
      setEmail(user.email || '');
      setDob(user.dob || '');
    }
  }, []);

  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  const handleSave = () => {
    if (!name.trim()) { setErr('Name is required'); return; }
    if (!isEmail(email)) { setErr('Invalid email'); return; }
    setErr('');

    const updatedUser = { ...user!, name: name.trim(), workspace: workspace.trim(), email: email.trim(), dob: dob.trim() };
    saveUser(updatedUser);
    showToast('Profile updated');
    setTimeout(() => navigation.goBack(), 500);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 22 }}>←</Text>
          </Pressable>
          <Text style={styles.title}>Profile</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
          <View style={styles.avatarSection}>
            <Avatar name={name} avatarUrl={user?.avatarUrl} size={80} />
            <Pressable><Text style={styles.changePhoto}>Change profile picture</Text></Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your full name" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Workspace name</Text>
            <TextInput style={styles.input} value={workspace} onChangeText={setWorkspace} placeholder="Workspace name" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="your@email.com" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Date of birth</Text>
            <TextInput style={styles.input} value={dob} onChangeText={setDob} placeholder="DD/MM/YYYY" />
          </View>

          {err ? <Text style={styles.err}>{err}</Text> : null}

          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>Save changes</Text>
          </Pressable>
        </ScrollView>
      </View>
      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  changePhoto: { fontSize: 14, textDecorationLine: 'underline', marginTop: 8 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.sec, marginBottom: 5 },
  input: { height: 50, backgroundColor: COLORS.sur, borderRadius: 10, paddingHorizontal: 14, fontSize: 16, color: COLORS.blk },
  err: { fontSize: 12, color: COLORS.red, marginBottom: 8 },
  saveBtn: { height: 52, backgroundColor: COLORS.blk, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});