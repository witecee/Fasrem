import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { CalendarEvent } from '../types';
import { COLORS } from '../constants';
import { fmt12 } from '../utils';

interface EventCardProps {
  event: CalendarEvent;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function EventCard({ event: ev, onPress, onLongPress }: EventCardProps) {
  const title = ev.title.length > 40 ? ev.title.slice(0, 40) + '\u2026' : ev.title;
  const today = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let badgeLbl: string;

  if (ev.date === today && ev.time) {
    const [hh, mm] = ev.time.split(':').map(Number);
    badgeLbl = fmt12(hh, mm);
  } else {
    const d = new Date(ev.date + 'T12:00');
    badgeLbl = `${d.getDate()} ${months[d.getMonth()]}`;
  }

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: ev.color || '#FF8E90' },
        ev.done && { opacity: 0.6 },
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.9 },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={styles.inner}>
        <View style={styles.checkCircle}>
          <View style={[styles.checkDot, { backgroundColor: ev.color || '#FF8E90' }]} />
        </View>
        <View style={styles.content}>
          <Text
            style={[styles.title, ev.done && { textDecorationLine: 'line-through' }]}
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>{badgeLbl}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    minHeight: 72,
    marginBottom: 2,
    overflow: 'hidden',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 12,
  },
  checkCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 16,
  },
  checkDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    lineHeight: 22,
  },
  dateBadge: {
    height: 28,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.blk,
  },
});