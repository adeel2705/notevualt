// src/screens/NotesListScreen.js

import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, TextInput, Platform,
} from 'react-native';
import { Storage  } from '../utils/storage';
import NoteCard    from '../components/NoteCard';

const L = { bg:'#f0f4ff', card:'#fff', text:'#1a1a2e', muted:'#8892b0', accent:'#6366f1', inputBg:'#f0f4ff', border:'#e0e7ff' };
const D = { bg:'#0f0f1a', card:'#1a1a2e', text:'#e2e8f0', muted:'#64748b', accent:'#818cf8', inputBg:'#0f172a', border:'#2d3748' };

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

export default function NotesListScreen({
  currentUser, darkMode, toggleDarkMode, onLogout, onAddNote, onEditNote, refreshTrigger,
}) {
  const C    = darkMode ? D : L;
  const KEY  = `nv_notes_${currentUser.username}`;
  const [notes,    setNotes]    = useState([]);
  const [search,   setSearch]   = useState('');
  const [filtered, setFiltered] = useState([]);

  useEffect(() => { loadNotes(); }, [refreshTrigger]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(notes); return; }
    const q = search.toLowerCase();
    setFiltered(notes.filter(n =>
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    ));
  }, [search, notes]);

  const loadNotes = async () => {
    const data   = await Storage.getItem(KEY);
    const parsed = data ? JSON.parse(data) : [];
    setNotes(parsed.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
  };

  const deleteNote = (id) => {
    confirmAction('🗑️ Delete?', 'This note will be permanently deleted!', async () => {
      const updated = notes.filter(n => n.id !== id);
      await Storage.setItem(KEY, JSON.stringify(updated));
      setNotes(updated);
    });
  };

  return (
    <View style={[st.container, { backgroundColor: C.bg }]}>

      {/* Header */}
      <View style={[st.header, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <View>
          <Text style={[st.greeting, { color: C.muted }]}>👋 Hello,</Text>
          <Text style={[st.userName,  { color: C.text  }]}>{currentUser.displayName}!</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={[st.iconBtn, { backgroundColor: C.inputBg }]} onPress={toggleDarkMode}>
            <Text style={{ fontSize: 18 }}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[st.iconBtn, { backgroundColor: '#fee2e2' }]}
            onPress={() => confirmAction('Logout', 'Are you sure you want to log out?', onLogout)}>
            <Text style={{ fontSize: 18 }}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={[st.searchBox, { backgroundColor: C.card }]}>
        <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
        <TextInput
          style={[st.searchInp, { color: C.text }]}
          placeholder="Search notes..."
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 &&
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: C.muted, fontSize: 18 }}>✕</Text>
          </TouchableOpacity>}
      </View>

      <Text style={{ fontSize: 12, marginHorizontal: 20, marginBottom: 8, color: C.muted }}>
        {filtered.length} note{filtered.length !== 1 ? 's' : ''}
        {search ? ` for "${search}"` : ' total'}
      </Text>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onEdit={() => onEditNote(item)}
            onDelete={() => deleteNote(item.id)}
            darkMode={darkMode}
          />
        )}
        ListEmptyComponent={
          <View style={st.emptyBox}>
            <Text style={{ fontSize: 60, textAlign: 'center' }}>📭</Text>
            <Text style={[st.emptyTitle, { color: C.text }]}>
              {search ? 'No notes found!' : 'No notes yet!'}
            </Text>
            <Text style={{ color: C.muted, fontSize: 13, textAlign: 'center' }}>
              {search ? 'Try a different keyword' : 'Tap "+" to write your first note'}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity style={[st.fab, { backgroundColor: C.accent }]} onPress={onAddNote}>
        <Text style={st.fabTxt}>+</Text>
      </TouchableOpacity>

    </View>
  );
}

const st = StyleSheet.create({
  container:  { flex: 1 },
  header:     { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingTop:52, paddingBottom:16, paddingHorizontal:20, borderBottomWidth:1 },
  greeting:   { fontSize: 13, fontWeight: '500' },
  userName:   { fontSize: 22, fontWeight: '800' },
  iconBtn:    { width:40, height:40, borderRadius:20, justifyContent:'center', alignItems:'center' },
  searchBox:  { flexDirection:'row', alignItems:'center', marginHorizontal:16, marginTop:16, marginBottom:8, borderRadius:14, paddingHorizontal:16, paddingVertical:10 },
  searchInp:  { flex: 1, fontSize: 15 },
  emptyBox:   { alignItems:'center', marginTop:80, paddingHorizontal:32 },
  emptyTitle: { fontSize:20, fontWeight:'700', marginVertical:8 },
  fab:        { position:'absolute', bottom:28, right:24, width:60, height:60, borderRadius:30, justifyContent:'center', alignItems:'center', elevation:10, shadowColor:'#6366f1', shadowOffset:{width:0,height:6}, shadowOpacity:0.4, shadowRadius:12 },
  fabTxt:     { color:'#fff', fontSize:32, fontWeight:'300', lineHeight:36 },
});
