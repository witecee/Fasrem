import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import Toast from '../components/Toast';

export default function PasswordScreen() {
  const navigation = useNavigation<any>();
  const user = useAppStore(s => s.getCurrentUser());
  const saveUser = useAppStore(s => s.saveUser);

  const [current, setCurrent] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [curErr, setCurErr] = useState('');
  const [newErr, setNewErr] = useState('');
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  const handleDone = () => {
    let ok = true;
    if (current !== user?.password) { setCurErr('Current password is incorrect'); ok = false; }
    else setCurErr('');
    if (newPw.length < 8) { setNewErr('Must be at least 8 characters'); ok = false; }
    else setNewErr('');
    if (!ok) return;

    if (user) {
      saveUser({ ...user, password: newPw });
    }
    showToast('Password updated');
    setTimeout(() => navigation.goBack(), 500);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 22 }}>←</Text>
          </Pressable>
          <Text style={styles.title}>Password</Text>
          <Pressable style={styles.doneBtn} onPress={handleDone}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>

        <View style={{ padding: 16 }}>
          <View style={styles.field}>
            <Text style={styles.label}>Current password</Text>
            <View style={styles.pwWrap}>
              <TextInput
                style={[styles.input, curErr ? styles.inputErr : null]}
                value={current}
                onChangeText={setCurrent}
                secureTextEntry={!showCurrent}
                placeholder="Enter current password"
              />
              <Pressable style={styles.eye} onPress={() => setShowCurrent(!showCurrent)}>
                <Text style={{ color: COLORS.sec }}>👁</Text>
              </Pressable>
            </View>
            {curErr ? <Text style={styles.err}>{curErr}</Text> : null}
          </View>

          <Pressable style={styles.forgotLink} onPress={() => showToast('Reset link sent!')}>
            <Text style={styles.forgotText}>Forgotten password?</Text>
          </Pressable>

          <View style={styles.field}>
            <Text style={styles.label}>New password</Text>
            <View style={styles.pwWrap}>
              <TextInput
                style={[styles.input, newErr ? styles.inputErr : null]}
                value={newPw}
                onChangeText={setNewPw}
                secureTextEntry={!showNew}
                placeholder="Create a strong password"
              />
              <Pressable style={styles.eye} onPress={() => setShowNew(!showNew)}>
                <Text style={{ color: COLORS.sec }}>👁</Text>
              </Pressable>
            </View>
            {newErr ? <Text style={styles.err}>{newErr}</Text> : null}
          </View>
        </View>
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
  doneBtn: { backgroundColor: COLORS.blk, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6, marginRight: 6 },
  doneText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.sec, marginBottom: 5 },
  pwWrap: { position: 'relative' },
  input: { height: 50, backgroundColor: COLORS.sur, borderRadius: 10, paddingHorizontal: 14, fontSize: 16, color: COLORS.blk, paddingRight: 46 },
  inputErr: { borderWidth: 2, borderColor: COLORS.red },
  eye: { position: 'absolute', right: 12, top: '50%', padding: 6 },
  err: { fontSize: 12, color: COLORS.red, marginTop: 4 },
  forgotLink: { alignSelf: 'flex-start', marginBottom: 14 },
  forgotText: { fontSize: 13, color: COLORS.hc, textDecorationLine: 'underline' },
});