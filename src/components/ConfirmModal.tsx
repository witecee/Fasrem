import React from 'react';
import { View, Text, Pressable, StyleSheet, Modal } from 'react-native';
import { COLORS } from '../constants';

interface ConfirmModalProps {
  visible: boolean;
  heading: string;
  body: string;
  okLabel: string;
  cancelLabel?: string;
  onOk: () => void;
  onCancel: () => void;
  darkOk?: boolean;
}

export function ConfirmModal({
  visible, heading, body, okLabel, cancelLabel = 'Cancel',
  onOk, onCancel, darkOk,
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.card} onPress={e => e.stopPropagation()}>
          <Text style={styles.heading}>{heading}</Text>
          <Text style={styles.body}>{body}</Text>
          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              style={[styles.okBtn, darkOk && styles.okBtnDark]}
              onPress={onOk}
            >
              <Text style={[styles.okText, darkOk && styles.okTextDark]}>
                {okLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 320,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.01,
    marginBottom: 8,
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    color: COLORS.sec,
    lineHeight: 22,
    marginBottom: 18,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.blk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.blk,
  },
  okBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okBtnDark: {
    backgroundColor: COLORS.blk,
  },
  okText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  okTextDark: {
    color: '#fff',
  },
});