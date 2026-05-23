import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../constants';

const ITEM_H = 72;
const { height: SH } = Dimensions.get('window');

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

export default function TimePickerScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const route = useRoute();
  const params = (route.params as any) || {};

  const initH = params.initialHour || 9;
  const initM = params.initialMinute || 0;

  const [hour, setHour] = useState(() => {
    const h24 = initH % 12 || 12;
    return h24;
  });
  const [minute, setMinute] = useState(initM);
  const [ampm, setAmPm] = useState<'am' | 'pm'>(initH >= 12 ? 'pm' : 'am');

  const hourRef = useRef<ScrollView>(null);
  const minRef = useRef<ScrollView>(null);
  const ampmRef = useRef<ScrollView>(null);

  useEffect(() => {
    const h24 = initH % 12 || 12;
    setHour(h24);
    setMinute(initM);
    setAmPm(initH >= 12 ? 'pm' : 'am');

    setTimeout(() => {
      hourRef.current?.scrollTo({ y: (h24 - 1) * ITEM_H + ITEM_H * 2, animated: false });
      minRef.current?.scrollTo({ y: initM * ITEM_H + ITEM_H * 2, animated: false });
      ampmRef.current?.scrollTo({ y: (ampm === 'am' ? 0 : 1) * ITEM_H + ITEM_H * 2, animated: false });
    }, 50);
  }, []);

  const handleCancel = () => navigation.goBack();

  const handleDone = () => {
    let h24 = hour % 12;
    if (ampm === 'pm') h24 = hour === 12 ? 12 : hour + 12;
    else h24 = hour === 12 ? 0 : hour;

    const timeStr = `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    if (params.onSelect) {
      params.onSelect(hour, minute, ampm);
    }
    navigation.goBack();
  };

  const handleHourScroll = (offset: number) => {
    const idx = Math.round((offset - ITEM_H * 2) / ITEM_H);
    const h = Math.max(1, Math.min(12, ((idx % 12) + 12) % 12 + 1));
    setHour(h);
  };

  const handleMinScroll = (offset: number) => {
    const idx = Math.round((offset - ITEM_H * 2) / ITEM_H);
    const m = ((idx % 60) + 60) % 60;
    setMinute(m);
  };

  const handleAmpmScroll = (offset: number) => {
    const idx = Math.round((offset - ITEM_H * 2) / ITEM_H);
    const a = idx % 2 === 0 ? 'am' : 'pm';
    setAmPm(a);
  };

  const renderColumn = (
    data: number[],
    selected: number,
    onScrollEnd: (offset: number) => void,
    formatter: (n: number) => string,
    ref: React.RefObject<ScrollView>,
  ) => (
    <ScrollView
      ref={ref as any}
      style={{ width: 96, height: ITEM_H * 5 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      onMomentumScrollEnd={e => onScrollEnd(e.nativeEvent.contentOffset.y)}
    >
      {[...data, ...data, ...data].map((n, i) => {
        const realIdx = i % data.length;
        const isSelected = realIdx === (selected - (data[0] as unknown as number) + 12) % 12;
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

  const renderAmPm = (
    selected: 'am' | 'pm',
    onScrollEnd: (offset: number) => void,
    ref: React.RefObject<ScrollView>,
  ) => (
    <ScrollView
      ref={ref as any}
      style={{ width: 70, height: ITEM_H * 5 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
      snapToInterval={ITEM_H}
      decelerationRate="fast"
      onMomentumScrollEnd={e => onScrollEnd(e.nativeEvent.contentOffset.y)}
    >
      {['am', 'pm', 'am', 'pm', 'am', 'pm'].map((a, i) => {
        const isSelected = a === selected && i % 2 === (selected === 'am' ? 0 : 1);
        return (
          <View key={i} style={[styles.item]}>
            <Text style={[styles.itemText, styles.itemAmPm, isSelected && styles.itemTextSelected]}>
              {a}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        <View style={styles.stage}>
          <View style={styles.row}>
            <View style={{ width: 96, height: ITEM_H * 5, overflow: 'hidden' }}>
              <ScrollView
                ref={hourRef}
                style={{ width: 96, height: ITEM_H * 5 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
                snapToInterval={ITEM_H}
                decelerationRate="fast"
                onMomentumScrollEnd={e => handleHourScroll(e.nativeEvent.contentOffset.y)}
              >
                {[...HOURS, ...HOURS, ...HOURS].map((h, i) => {
                  const realIdx = i % 12;
                  const isSelected = realIdx === (hour - 1 + 12) % 12;
                  return (
                    <View key={i} style={[styles.item]}>
                      <Text style={[styles.itemText, isSelected && styles.itemTextSelected, isSelected && styles.itemTextLarge]}>
                        {h}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            <Text style={styles.colon}>:</Text>

            <View style={{ width: 96, height: ITEM_H * 5, overflow: 'hidden' }}>
              <ScrollView
                ref={minRef}
                style={{ width: 96, height: ITEM_H * 5 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
                snapToInterval={ITEM_H}
                decelerationRate="fast"
                onMomentumScrollEnd={e => handleMinScroll(e.nativeEvent.contentOffset.y)}
              >
                {[...MINUTES, ...MINUTES, ...MINUTES].map((m, i) => {
                  const realIdx = i % 60;
                  const isSelected = realIdx === minute;
                  return (
                    <View key={i} style={[styles.item]}>
                      <Text style={[styles.itemText, isSelected && styles.itemTextSelected, isSelected && styles.itemTextLarge]}>
                        {String(m).padStart(2, '0')}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>

            <Text style={{ fontSize: 20, fontWeight: '700', color: COLORS.blk, alignSelf: 'center', marginHorizontal: 8 }}> </Text>

            <View style={{ width: 70, height: ITEM_H * 5, overflow: 'hidden' }}>
              <ScrollView
                ref={ampmRef}
                style={{ width: 70, height: ITEM_H * 5 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: ITEM_H * 2 }}
                snapToInterval={ITEM_H}
                decelerationRate="fast"
                onMomentumScrollEnd={e => handleAmpmScroll(e.nativeEvent.contentOffset.y)}
              >
                {['am', 'pm', 'am', 'pm', 'am', 'pm'].map((a, i) => {
                  const isSelected = a === ampm;
                  return (
                    <View key={i} style={[styles.item]}>
                      <Text style={[styles.itemText, styles.itemAmPm, isSelected && styles.itemTextSelected]}>
                        {a}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          <View style={styles.selLine} />
          <View style={styles.fadeTop} />
          <View style={styles.fadeBottom} />
        </View>
      </View>

      <View style={styles.buttons}>
        <Pressable style={styles.cancelBtn} onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable style={styles.doneBtn} onPress={handleDone}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stage: { width: '100%', height: ITEM_H * 5, position: 'relative' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: ITEM_H * 5 },
  item: { height: ITEM_H, alignItems: 'center', justifyContent: 'center' },
  itemSelected: {},
  itemText: { fontSize: 26, fontWeight: '300', color: 'rgba(0,0,0,0.14)' },
  itemTextSelected: { fontSize: 58, fontWeight: '700', color: '#111', letterSpacing: -4 },
  itemAmPm: { fontSize: 16 },
  colon: { fontSize: 52, fontWeight: '700', color: '#111', alignSelf: 'center', marginBottom: 4 },
  selLine: { position: 'absolute', top: ITEM_H, left: 0, right: 0, height: ITEM_H, backgroundColor: 'rgba(255,255,255,0.82)' },
  fadeTop: { position: 'absolute', top: 0, left: 0, right: 0, height: '44%', backgroundColor: 'rgba(255,255,255,1)', pointerEvents: 'none' },
  fadeBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '44%', backgroundColor: 'rgba(255,255,255,1)', pointerEvents: 'none' },
  buttons: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingBottom: 34 },
  cancelBtn: { flex: 1, height: 44, borderWidth: 1.5, borderColor: COLORS.div, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 14, fontWeight: '600', color: COLORS.sec },
  doneBtn: { flex: 1, height: 44, backgroundColor: COLORS.blk, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  doneText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});