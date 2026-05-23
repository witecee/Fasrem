import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { COLORS } from '../constants';

const ITEM_H = 72;
const { height: SH } = Dimensions.get('window');

interface DrumTimePickerProps {
  initialHour?: number;
  initialMinute?: number;
  initialAmPm?: 'am' | 'pm';
  onChange: (hour: number, minute: number, ampm: 'am' | 'pm') => void;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export default function DrumTimePicker({
  initialHour = 9,
  initialMinute = 0,
  initialAmPm = 'am',
  onChange,
}: DrumTimePickerProps) {
  const hourRef = useRef<ScrollView>(null);
  const minRef = useRef<ScrollView>(null);
  const ampmRef = useRef<ScrollView>(null);

  const [hour, setHour] = React.useState(initialHour);
  const [minute, setMinute] = React.useState(initialMinute);
  const [ampm, setAmPm] = React.useState<'am' | 'pm'>(initialAmPm);

  useEffect(() => {
    setTimeout(() => {
      hourRef.current?.scrollTo({ y: (hour - 1) * ITEM_H, animated: false });
      minRef.current?.scrollTo({ y: minute * ITEM_H, animated: false });
      const ampmIdx = ampm === 'am' ? 0 : 1;
      ampmRef.current?.scrollTo({ y: ampmIdx * ITEM_H, animated: false });
    }, 50);
  }, []);

  const handleHourScroll = (offset: number) => {
    const idx = Math.round(offset / ITEM_H);
    const h = Math.max(1, Math.min(12, ((idx % 12) + 12) % 12 + 1));
    setHour(h);
    onChange(h, minute, ampm);
  };

  const handleMinScroll = (offset: number) => {
    const idx = Math.round(offset / ITEM_H);
    const m = ((idx % 60) + 60) % 60;
    setMinute(m);
    onChange(hour, m, ampm);
  };

  const handleAmpmScroll = (offset: number) => {
    const idx = Math.round(offset / ITEM_H);
    const a = idx % 2 === 0 ? 'am' : 'pm';
    setAmPm(a);
    onChange(hour, minute, a);
  };

  const renderItems = (
    data: number[],
    selected: number,
    onScrollEnd: (offset: number) => void,
    formatter: (n: number) => string,
  ) => (
    <ScrollView
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      onMomentumScrollEnd={e => onScrollEnd(e.nativeEvent.contentOffset.y)}
      contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
    >
      {[...data, ...data, ...data].map((n, i) => {
        const isSelected = (i % data.length) === (selected - (data[0] as unknown as number) + 1 || 0);
        return (
          <View key={i} style={[styles.item, isSelected && styles.itemSelected]}>
            <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
              {formatter(n)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );

  const renderSimpleItems = (
    data: string[],
    selected: string,
    onScrollEnd: (offset: number) => void,
  ) => (
    <ScrollView
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      onMomentumScrollEnd={e => onScrollEnd(e.nativeEvent.contentOffset.y)}
      contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
    >
      {[...data, ...data, ...data].map((item, i) => {
        const realIdx = i % data.length;
        const isSelected = item === selected;
        return (
          <View key={i} style={[styles.item, isSelected && styles.itemSelected]}>
            <Text style={[styles.itemText, isSelected && styles.itemTextSelected]}>
              {item}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.fadeTop} />
      <View style={styles.selectionLine} />
      <View style={styles.row}>
        <View style={styles.col}>
          {renderItems(HOURS as unknown as number[], hour, handleHourScroll, v => String(v))}
        </View>
        <Text style={styles.colon}>:</Text>
        <View style={styles.col}>
          {renderItems(MINUTES, minute, handleMinScroll, v => String(v).padStart(2, '0'))}
        </View>
        <Text style={styles.colon}> </Text>
        <View style={[styles.col, styles.ampmCol]}>
          {renderSimpleItems(['am', 'pm'], ampm, handleAmpmScroll)}
        </View>
      </View>
      <View style={styles.fadeBottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: ITEM_H * 3,
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ITEM_H * 3,
  },
  col: {
    width: 60,
    height: ITEM_H * 3,
    overflow: 'hidden',
  },
  ampmCol: {
    width: 50,
  },
  colon: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.blk,
    marginHorizontal: 8,
    alignSelf: 'center',
  },
  item: {
    height: ITEM_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemSelected: {},
  itemText: {
    fontSize: 17,
    fontWeight: '400',
    color: 'rgba(26,26,26,0.22)',
  },
  itemTextSelected: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.blk,
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '38%',
    backgroundColor: 'rgba(245,245,245,0.96)',
    zIndex: 2,
    pointerEvents: 'none',
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '38%',
    backgroundColor: 'rgba(245,245,245,0.96)',
    zIndex: 2,
    pointerEvents: 'none',
  },
  selectionLine: {
    position: 'absolute',
    top: ITEM_H,
    left: 0,
    right: 0,
    height: ITEM_H,
    backgroundColor: 'rgba(255,255,255,0.82)',
    zIndex: 1,
  },
});