import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../constants';
import { useAppStore } from '../store';
import { isEmail } from '../utils';
import Toast from '../components/Toast';

type Props = { navigation: NativeStackNavigationProp<any> };

export default function SignupScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [nameErr, setNameErr] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setToastVisible(true);
  };

  const handleSignup = () => {
    let ok = true;
    if (!name.trim()) { setNameErr('Name is required'); ok = false; }
    else setNameErr('');
    if (!isEmail(email)) { setEmailErr('Please enter a valid email'); ok = false; }
    else setEmailErr('');
    if (password.length < 8) { setPwErr('Must be at least 8 characters'); ok = false; }
    else setPwErr('');

    if (!ok) return;

    const { users, loginAs } = useAppStore.getState();
    const workspace = name.trim().split(' ')[0];
    users[email] = {
      name: name.trim(),
      email,
      password,
      workspace,
      dob: '',
      avatarUrl: '',
    };
    useAppStore.setState({ users });
    loginAs(email);
    navigation.replace('Main');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}><Text style={styles.logoText}>🔔</Text></View>
          <Text style={styles.logoName}>Fasrem</Text>
        </View>

        <Text style={styles.heading}>Create account</Text>
        <Text style={styles.subtitle}>Join Fasrem and stay on top of everything</Text>

        <TouchableOpacity style={styles.googleBtn} onPress={() => showToast('Google SSO coming soon!')}>
          <Text style={styles.googleBtnText}>G</Text>
          <Text style={styles.googleBtnLabel}>Continue with Google</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={[styles.input, nameErr ? styles.inputErr : null]}
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
          />
          {nameErr ? <Text style={styles.error}>{nameErr}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, emailErr ? styles.inputErr : null]}
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {emailErr ? <Text style={styles.error}>{emailErr}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.pwWrap}>
            <TextInput
              style={[styles.input, styles.pwInput, pwErr ? styles.inputErr : null]}
              value={password}
              onChangeText={setPassword}
              placeholder="Min. 8 characters"
              secureTextEntry={!showPw}
            />
            <TouchableOpacity style={styles.eye} onPress={() => setShowPw(!showPw)}>
              <Text style={{ color: COLORS.sec }}>{showPw ? '👁️' : '👁️‍🗨️'}</Text>
            </TouchableOpacity>
          </View>
          {pwErr ? <Text style={styles.error}>{pwErr}</Text> : null}
        </View>

        <Pressable style={styles.submitBtn} onPress={handleSignup}>
          <Text style={styles.submitText}>Create Account</Text>
        </Pressable>

        <Text style={styles.footer}>
          Already have an account?{' '}
          <Text style={styles.link} onPress={() => navigation.goBack()}>
            Sign in
          </Text>
        </Text>
      </ScrollView>

      <Toast message={toastMsg} visible={toastVisible} onHide={() => setToastVisible(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingTop: 60 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: { width: 40, height: 40, backgroundColor: COLORS.blk, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22 },
  logoName: { fontSize: 22, fontWeight: '600' },
  heading: { fontSize: 26, fontWeight: '600', marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.sec, marginBottom: 28, lineHeight: 21 },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52, borderWidth: 1.5, borderColor: COLORS.div, borderRadius: 12, marginBottom: 18 },
  googleBtnText: { fontSize: 20, fontWeight: '700', color: '#4285F4' },
  googleBtnLabel: { fontSize: 15, fontWeight: '600' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.div },
  orText: { fontSize: 13, color: COLORS.sec },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.sec, marginBottom: 5 },
  input: { height: 50, backgroundColor: COLORS.sur, borderRadius: 10, paddingHorizontal: 14, fontSize: 16, color: COLORS.blk, borderWidth: 2, borderColor: 'transparent' },
  inputErr: { borderColor: COLORS.red },
  error: { fontSize: 12, color: COLORS.red, marginTop: 4 },
  pwWrap: { position: 'relative' },
  pwInput: { paddingRight: 46 },
  eye: { position: 'absolute', right: 12, top: '50%', padding: 6 },
  submitBtn: { height: 52, backgroundColor: COLORS.blk, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', fontSize: 14, color: COLORS.sec, paddingTop: 20 },
  link: { color: COLORS.hc, fontWeight: '600' },
});