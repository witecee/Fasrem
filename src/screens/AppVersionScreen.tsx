import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function AppVersionScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 22 }}>←</Text>
        </Pressable>
        <Text style={styles.title}>App version</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1, padding: 16 }}>
        <Text style={styles.currentVersion}>Current version</Text>
        <Text style={styles.versionNum}>1.0.0</Text>

        <Text style={styles.sectionTitle}>App info</Text>
        <Text style={styles.infoText}>
          This application is developed to provide a structured and reliable approach to managing reminders, tasks, and personal commitments. It offers a comprehensive set of features that enable users to create, organize, and customize reminders with precision and ease.
          {'\n\n'}
          From single alerts to recurring schedules, the platform ensures that important activities are consistently tracked and addressed in a timely manner.
          {'\n\n'}
          The design emphasizes clarity, efficiency, and usability, allowing individuals to navigate the application effortlessly while maintaining full control over their planning processes.
          {'\n\n'}
          We remain committed to delivering a dependable and user-focused experience. Enjoy and thank you.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, height: 52 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '600' },
  currentVersion: { fontSize: 13, fontWeight: '500', color: '#9E9E9E', marginBottom: 4 },
  versionNum: { fontSize: 22, fontWeight: '600', letterSpacing: 0.01, marginBottom: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  infoText: { fontSize: 14, color: '#9E9E9E', lineHeight: 26 },
});