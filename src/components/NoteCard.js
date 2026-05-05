// src/components/NoteCard.js

import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { formatDate } from '../utils/helpers';

const CL = ['#fffde7', '#fce4ec', '#e8f5e9', '#e3f2fd', '#f3e5f5'];
const CD = ['#1a1500', '#1a000d', '#001a08', '#001018', '#10001a'];

export default function NoteCard({ note, onEdit, onDelete, darkMode }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);

  const idx        = note.id.charCodeAt(0) % 5;
  const bg         = darkMode ? CD[idx] : CL[idx];
  const textColor  = darkMode ? '#e2e8f0' : '#1a1a2e';
  const mutedColor = darkMode ? '#64748b' : '#8892b0';
  const borderColor= darkMode ? '#2d3748' : '#e2e8f0';
  const preview    = note.content
    ? (note.content.length > 90 ? note.content.substring(0, 90) + '...' : note.content)
    : 'No content...';

  return (
    <Animated.View style={{ opacity: fade }}>
      <TouchableOpacity
        style={[st.card, { backgroundColor: bg, borderColor }]}
        onPress={onEdit}
        activeOpacity={0.85}>
        <Text style={[st.title, { color: textColor }]} numberOfLines={1}>
          {note.title || 'Untitled Note'}
        </Text>
        <Text style={[st.preview, { color: mutedColor }]} numberOfLines={2}>
          {preview}
        </Text>
        <View style={st.footer}>
          <Text style={[st.date, { color: mutedColor }]}>🕐 {formatDate(note.updatedAt)}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              style={[st.btn, { backgroundColor: darkMode ? '#1e1b4b' : '#e0e7ff' }]}
              onPress={onEdit}>
              <Text style={{ fontSize: 14 }}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[st.btn, { backgroundColor: '#fee2e2' }]}
              onPress={onDelete}>
              <Text style={{ fontSize: 14 }}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  card: {
    borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  title:   { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  preview: { fontSize: 13, lineHeight: 20, marginBottom: 12 },
  footer:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date:    { fontSize: 11 },
  btn:     { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
});
