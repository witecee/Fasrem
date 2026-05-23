import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Dimensions, FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../constants';
import { useAppStore } from '../store';

const { width: W } = Dimensions.get('window');

const SLIDES = [
  {
    title: 'Never forget what matters',
    desc: 'Smart reminders that keep you on track — from single alerts to recurring schedules.',
    color: '#B5F2FC',
  },
  {
    title: 'Set priorities, stay focused',
    desc: 'Mark reminders HIGH, MEDIUM or LOW — know what needs attention first.',
    color: '#EEB02B22',
  },
  {
    title: 'Your schedule, your way',
    desc: 'Repeat reminders daily, weekly or monthly — your commitments, always remembered.',
    color: '#1A1A1A0D',
  },
];

type Props = { navigation: NativeStackNavigationProp<any> };

export default function OnboardingScreen({ navigation }: Props) {
  const [slide, setSlide] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const completeOnboarding = useAppStore(s =  s.ob);

  const next = () => {
    if (slide < 2) {
      flatListRef.current?.scrollToIndex({ index: slide + 1 });
      setSlide(slide + 1);
    } else {
      useAppStore.setState({ ob: true });
      navigation.replace('Login');
    }
  };

  const skip = () => {
    useAppStore.setState({ ob: true });
    navigation.replace('Login');
  };

  const renderSlide = ({ item, index }: { item: typeof SLIDES[0]; index: number }) => (
    <View style={[styles.slide, { width: W }]}>
      <View style={[styles.illus, { backgroundColor: item.color }]}>
        <Text style={styles.illusText}>📋</Text>
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc}>{item.desc}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {[0, 1, 2].map(i => (
            <View
              key={i}
              style={[styles.dot, i === slide && styles.dotActive]}
            />
          ))}
        </View>

        <Pressable style={styles.btn} onPress={next}>
          <Text style={styles.btnText}>{slide === 2 ? 'Get Started' : 'Next'}</Text>
        </Pressable>

        <Pressable onPress={skip}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 60,
  },
  illus: {
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  illusText: {
    fontSize: 80,
  },
  title: {
    fontSize: 25,
    fontWeight: '600',
    letterSpacing: 0.01,
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 32,
  },
  desc: {
    fontSize: 14,
    color: COLORS.sec,
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: 10,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 34,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.div,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.blk,
  },
  btn: {
    height: 52,
    backgroundColor: COLORS.blk,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  skipText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.sec,
    padding: 12,
  },
});
