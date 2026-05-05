// src/screens/AddEditNoteScreen.js

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native';
import { Storage  }              from '../utils/storage';
import { generateId, formatDate } from '../utils/helpers';

const L = { bg:'#f0f4ff', card:'#fff', text:'#1a1a2e', muted:'#8892b0', accent:'#6366f1', border:'#e0e7ff' };
const D = { bg:'#0f0f1a', card:'#1a1a2e', text:'#e2e8f0', muted:'#64748b', accent:'#818cf8', border:'#2d3748' };

const confirmAction = (title, msg, onYes) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onYes();
  } else {
    Alert.alert(title, msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: onYes },
    ]);
  }
};

export default function AddEditNoteScreen({ currentUser, existingNote, onSave, onBack, darkMode }) {
  const C         = darkMode ? D : L;
  const isEditing = !!existingNote;
  const KEY       = `nv_notes_${currentUser.username}`;

  const [title,   setTitle]   = useState(existingNote ? existingNote.title   : '');
  const [content, setContent] = useState(existingNote ? existingNote.content : '');

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      if (Platform.OS === 'web') window.alert('Please write something!');
      else Alert.alert('❌ Error', 'Please write something!');
      return;
    }
    const raw   = await Storage.getItem(KEY);
    let notes   = raw ? JSON.parse(raw) : [];
    const now   = new Date().toISOString();
    if (isEditing) {
      notes = notes.map(n =>
        n.id === existingNote.id
          ? { ...n, title: title.trim() || 'Untitled', content: content.trim(), updatedAt: now }
          : n
      );
    } else {
      notes.unshift({
        id: generateId(),
        title:   title.trim() || 'Untitled',
        content: content.trim(),
        createdAt: now, updatedAt: now,
      });
    }
    await Storage.setItem(KEY, JSON.stringify(notes));
    onSave();
  };

  const handleBack = () => {
    const hasChanges = isEditing
      ? title !== existingNote.title || content !== existingNote.content
      : title.trim() || content.trim();
    if (hasChanges) {
      confirmAction('⚠️ Go Back?', 'Your changes will not be saved!', onBack);
    } else { onBack(); }
  };

  return (
    <KeyboardAvoidingView
      style={[{ flex: 1 }, { backgroundColor: C.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Header */}
      <View style={[st.header, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={handleBack} style={{ padding: 8 }}>
          <Text style={{ color: C.accent, fontSize: 15, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ color: C.text, fontSize: 17, fontWeight: '700' }}>
          {isEditing ? '✏️ Edit Note' : '📝 New Note'}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={{ backgroundColor: C.accent, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 10 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }} keyboardShouldPersistTaps="handled">
        {isEditing &&
          <Text style={{ color: C.muted, fontSize: 12, marginBottom: 16 }}>
            🕐 Last edited: {formatDate(existingNote.updatedAt)}
          </Text>}

        <TextInput
          style={{ fontSize: 22, fontWeight: '700', color: C.text, borderBottomWidth: 1.5, borderBottomColor: C.border, paddingBottom: 12, marginBottom: 16 }}
          placeholder="Title..."
          placeholderTextColor={C.muted}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <TextInput
          style={{ fontSize: 16, lineHeight: 26, color: C.text, minHeight: 300 }}
          placeholder="Write your note here..."
          placeholderTextColor={C.muted}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          autoFocus={!isEditing}
        />
        <Text style={{ color: C.muted, fontSize: 11, textAlign: 'right', marginTop: 12 }}>
          {content.length} characters
        </Text>
      </ScrollView>

    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  header: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingTop:52, paddingBottom:16, paddingHorizontal:16, borderBottomWidth:1 },
});
