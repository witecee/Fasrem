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

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [emailErr, setEmailErr] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setToastVisible(true);
  };

  const handleLogin = () => {
    let ok = true;
    if (!isEmail(email)) { setEmailErr('Please enter a valid email'); ok = false; }
    else setEmailErr('');

    const { users, loginAs } = useAppStore.getState();
    if (ok && (!users[email] || users[email].password !== password)) {
      setPwErr('Incorrect password'); ok = false;
    } else if (ok) {
      setPwErr('');
      loginAs(email);
      navigation.replace('Main');
    }
  };

  const handleGoogle = () => {
    showToast('Google sign-in coming soon!');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}><Text style={styles.logoText}>🔔</Text></View>
          <Text style={styles.logoName}>Fasrem</Text>
        </View>

        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue to Fasrem</Text>

        <TouchableOpacity style={styles.googleBtn} onPress={handleGoogle}>
          <Text style={styles.googleBtnText}>G</Text>
          <Text style={styles.googleBtnLabel}>Continue with Google</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>or</Text>
          <View style={styles.orLine} />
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
              placeholder="Enter your password"
              secureTextEntry={!showPw}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eye}
              onPress={() => setShowPw(!showPw)}
            >
              <Text style={{ color: COLORS.sec }}>{showPw ? '👁️' : '👁️‍🗨️'}</Text>
            </TouchableOpacity>
          </View>
          {pwErr ? <Text style={styles.error}>{pwErr}</Text> : null}
        </View>

        <Pressable
          style={styles.forgot}
          onPress={() => showToast('Reset link sent to your email!')}
        >
          <Text style={styles.forgotText}>Forgot password?</Text>
        </Pressable>

        <Pressable style={styles.submitBtn} onPress={handleLogin}>
          <Text style={styles.submitText}>Sign In</Text>
        </Pressable>

        <Text style={styles.footer}>
          Don't have an account?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
            Sign up
          </Text>
        </Text>
      </ScrollView>

      <Toast
        message={toastMsg}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
  },
  logoIcon: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.blk,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 22,
  },
  logoName: {
    fontSize: 22,
    fontWeight: '600',
  },
  heading: {
    fontSize: 26,
    fontWeight: '600',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.sec,
    marginBottom: 28,
    lineHeight: 21,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.div,
    borderRadius: 12,
    marginBottom: 18,
  },
  googleBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleBtnLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  orLine: { flex: 1, height: 1, backgroundColor: COLORS.div },
  orText: { fontSize: 13, color: COLORS.sec },
  field: { marginBottom: 14 },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.sec,
    marginBottom: 5,
  },
  input: {
    height: 50,
    backgroundColor: COLORS.sur,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.blk,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputErr: {
    borderColor: COLORS.red,
  },
  error: {
    fontSize: 12,
    color: COLORS.red,
    marginTop: 4,
  },
  pwWrap: { position: 'relative' },
  pwInput: { paddingRight: 46 },
  eye: {
    position: 'absolute',
    right: 12,
    top: '50%',
    padding: 6,
  },
  forgot: { alignSelf: 'flex-start', marginBottom: 14 },
  forgotText: {
    fontSize: 13,
    color: COLORS.hc,
    textDecorationLine: 'underline',
  },
  submitBtn: {
    height: 52,
    backgroundColor: COLORS.blk,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.sec,
    paddingTop: 20,
  },
  link: {
    color: COLORS.hc,
    fontWeight: '600',
  },
});