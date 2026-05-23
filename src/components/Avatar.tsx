import React from 'react';
import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { COLORS } from '../constants';
import { initials } from '../utils';

interface AvatarProps {
  name: string;
  avatarUrl?: string;
  size?: number;
  onPress?: () => void;
}

export default function Avatar({ name, avatarUrl, size = 36, onPress }: AvatarProps) {
  const content = avatarUrl ? (
    <Image
      source={{ uri: avatarUrl }}
      style={[styles.img, { width: size, height: size, borderRadius: size / 2 }]}
    />
  ) : (
    <Text style={[styles.initials, { fontSize: size * 0.42 }]}>
      {initials(name)}
    </Text>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={{ opacity: 0.85 }}>
        <View
          style={[
            styles.container,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          {content}
        </View>
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.div,
    overflow: 'hidden',
  },
  initials: {
    fontWeight: '700',
    color: COLORS.blk,
  },
  img: {
    resizeMode: 'cover',
  },
});