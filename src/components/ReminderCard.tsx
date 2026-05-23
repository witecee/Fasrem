import React from 'react';
import {
  View, Text, Pressable, StyleSheet, Dimensions,
} from 'react-native';
import { COLORS } from '../constants';
import { Priority, Reminder } from '../types';

const { width: SCREEN_W } = Dimensions.get('window');

interface ReminderCardProps {
  reminder: Reminder;
  onPress: () => void;
  onLongPress?: () => void;
}

const PRIORITY_BG: Record<Priority, string> = {
  HIGH: COLORS.hc,
  MEDIUM: COLORS.mc,
  LOW: COLORS.lc,
};

const getBadgeText = (r: Reminder): string => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (r.date === today) {
    if (r.time) {
      const [hh, mm] = r.time.split(':').map(Number);
      const ap = hh >= 12 ? 'pm' : 'am';
      const h = hh % 12 || 12;
      return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
    }
    return 'Today';
  }
  const d = new Date(r.date + 'T12:00');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
};

export default function ReminderCard({ reminder: r, onPress, onLongPress }: ReminderCardProps) {
  const bg = PRIORITY_BG[r.priority];
  const title =
    r.title.length > 40 ? r.title.slice(0, 40) + '\u2026' : r.title;
  const badge = getBadgeText(r);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: r.done ? '#888' : bg },
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.9 },
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={styles.cardInner}>
        <View style={styles.checkCircle}>
          <View
            style={[
              styles.checkDot,
              { backgroundColor: r.done ? '#fff' : bg === COLORS.hc ? COLORS.hv : bg === COLORS.mc ? COLORS.mv : COLORS.lv },
            ]}
          />
        </View>
        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              r.done && { textDecorationLine: 'line-through', opacity: 0.6 },
            ]}
            numberOfLines={2}
          >
            {title}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      </View>
      <View style={styles.waveContainer}>
        <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>
          ~~~~~~~~~~~~~~~~~~~~~~~~
        </Text>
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
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 12,
    zIndex: 3,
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
  badge: {
    height: 28,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.blk,
  },
  waveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
});