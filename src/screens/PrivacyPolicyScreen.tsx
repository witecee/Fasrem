import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../constants';
import Toast from '../components/Toast';
import { useState } from 'react';

export default function PrivacyPolicyScreen() {
  const navigation = useNavigation<any>();
  const [toastMsg, setToast] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const showToast = (msg: string) => { setToast(msg); setToastVisible(true); };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>Privacy policy</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1, padding: 16 }}>
        <Text style={styles.sectionTitle}>Privacy Policy and Terms</Text>
        <Pressable onPress={() => showToast('Opening privacy policy...')}>
          <Text style={styles.link}>Read online</Text>
        </Pressable>
        <Text style={styles.body}>
          Your privacy is important to us. This app stores your data locally on your device
          and does not share your personal information with third parties without your consent.
        </Text>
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
  sectionTitle: { fontSize: 16, fontWeight: '500', marginBottom: 8 },
  link: { fontSize: 14, color: COLORS.hc, textDecorationLine: 'underline', marginBottom: 16 },
  body: { fontSize: 14, color: COLORS.sec, lineHeight: 24 },
});