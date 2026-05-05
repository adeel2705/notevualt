// src/screens/AdminDashboard.js
// ============================================================
//  NoteVaullt — Admin Dashboard
//  Login:  username = admin   |   password = admin123
//
//  Features:
//   Tab 1 – Overview  : stats + recent users + recent notes
//   Tab 2 – Users     : list all users, search, delete
//   Tab 3 – Notes     : list all notes, search, delete
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, Platform, ActivityIndicator, RefreshControl, TextInput,
} from 'react-native';
import { Storage  } from '../utils/storage';
import { formatDate } from '../utils/helpers';

// ── Palettes ─────────────────────────────────────────────────
const L = {
  bg:'#f0f4ff', card:'#fff', text:'#1a1a2e', muted:'#8892b0',
  accent:'#6366f1', danger:'#ef4444', border:'#e0e7ff',
  statBg:'#f8f9ff', header:'#fff',
  tabActive:'#6366f1', tabTxt:'#fff',
  tabInactive:'#e0e7ff', tabInactiveTxt:'#6366f1',
};
const D = {
  bg:'#0f0f1a', card:'#1a1a2e', text:'#e2e8f0', muted:'#64748b',
  accent:'#818cf8', danger:'#f87171', border:'#2d3748',
  statBg:'#0f172a', header:'#1a1a2e',
  tabActive:'#818cf8', tabTxt:'#fff',
  tabInactive:'#2d3748', tabInactiveTxt:'#818cf8',
};

const TABS = ['📊 Overview', '👥 Users', '📝 Notes'];

// ── Confirm helper ────────────────────────────────────────────
const ask = (title, msg, onYes) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onYes();
  } else {
    Alert.alert(title, msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onYes },
    ]);
  }
};

// ═══════════════════════════════════════════════════════════════
export default function AdminDashboard({ darkMode, toggleDarkMode, onLogout }) {
  const C = darkMode ? D : L;

  const [tab,        setTab]        = useState(0);
  const [users,      setUsers]      = useState({});   // { username: {...} }
  const [allNotes,   setAllNotes]   = useState([]);   // [ {...note, owner} ]
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [noteSearch, setNoteSearch] = useState('');

  // ── Load all data ─────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const raw        = await Storage.getItem('nv_users');
      const parsedUsers = raw ? JSON.parse(raw) : {};
      setUsers(parsedUsers);

      const collected = [];
      for (const uname of Object.keys(parsedUsers)) {
        const nRaw = await Storage.getItem(`nv_notes_${uname}`);
        if (nRaw) {
          JSON.parse(nRaw).forEach(n => collected.push({ ...n, owner: uname }));
        }
      }
      collected.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      setAllNotes(collected);
    } catch (e) { console.log('Admin loadData error:', e); }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);
  const onRefresh = () => { setRefreshing(true); loadData(); };

  // ── Delete user (+ all their notes) ──────────────────────
  const deleteUser = (username) => {
    ask('🗑️ Delete User',
      `Delete "${username}" and ALL their notes? Cannot be undone.`,
      async () => {
        try {
          const raw = await Storage.getItem('nv_users');
          const u   = raw ? JSON.parse(raw) : {};
          delete u[username];
          await Storage.setItem('nv_users', JSON.stringify(u));
          await Storage.removeItem(`nv_notes_${username}`);
          loadData();
        } catch (e) { console.log('deleteUser error:', e); }
      }
    );
  };

  // ── Delete a single note ──────────────────────────────────
  const deleteNote = (note) => {
    ask('🗑️ Delete Note',
      `Delete "${note.title || 'Untitled'}" by @${note.owner}?`,
      async () => {
        try {
          const key  = `nv_notes_${note.owner}`;
          const raw  = await Storage.getItem(key);
          const list = raw ? JSON.parse(raw) : [];
          await Storage.setItem(key, JSON.stringify(list.filter(n => n.id !== note.id)));
          loadData();
        } catch (e) { console.log('deleteNote error:', e); }
      }
    );
  };

  // ── Filtered lists ────────────────────────────────────────
  const filteredUsers = Object.entries(users).filter(([uname, info]) => {
    const q = userSearch.toLowerCase();
    return !q || uname.toLowerCase().includes(q) || info.displayName.toLowerCase().includes(q);
  });

  const filteredNotes = allNotes.filter(n => {
    const q = noteSearch.toLowerCase();
    return !q || n.title.toLowerCase().includes(q) ||
           n.content.toLowerCase().includes(q) || n.owner.toLowerCase().includes(q);
  });

  // ── Stats ─────────────────────────────────────────────────
  const totalUsers = Object.keys(users).length;
  const totalNotes = allNotes.length;
  const avgNotes   = totalUsers > 0 ? (totalNotes / totalUsers).toFixed(1) : '0';
  const mostActive = (() => {
    if (!allNotes.length) return 'No data';
    const cnt = {};
    allNotes.forEach(n => { cnt[n.owner] = (cnt[n.owner] || 0) + 1; });
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    return top ? `@${top[0]} (${top[1]})` : 'No data';
  })();

  // ── Splash ────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[s.center, { backgroundColor: C.bg }]}>
        <ActivityIndicator size="large" color={C.accent} />
        <Text style={[{ color: C.muted, marginTop: 12, fontSize: 14 }]}>Loading admin data…</Text>
      </View>
    );
  }

  // ═══════════════════════════════════════════════════════════
  return (
    <View style={[s.root, { backgroundColor: C.bg }]}>

      {/* ── Header ────────────────────────────────────────── */}
      <View style={[s.header, { backgroundColor: C.header, borderBottomColor: C.border }]}>
        <View>
          <Text style={[s.headerApp,   { color: C.muted  }]}>NoteVaullt</Text>
          <Text style={[s.headerTitle, { color: C.accent }]}>⚙️ Admin Panel</Text>
        </View>
        <View style={{ flexDirection:'row', gap:8 }}>
          <TouchableOpacity style={[s.iconBtn, { backgroundColor: C.statBg }]} onPress={toggleDarkMode}>
            <Text style={{ fontSize:18 }}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.iconBtn, { backgroundColor:'#fee2e2' }]}
            onPress={() => ask('Logout', 'Log out of admin panel?', onLogout)}>
            <Text style={{ fontSize:18 }}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Tab Bar ───────────────────────────────────────── */}
      <View style={[s.tabBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        {TABS.map((name, i) => (
          <TouchableOpacity
            key={i}
            style={[s.tabBtn, { backgroundColor: tab === i ? C.tabActive : C.tabInactive }]}
            onPress={() => setTab(i)}
            activeOpacity={0.8}>
            <Text style={[s.tabTxt, { color: tab === i ? C.tabTxt : C.tabInactiveTxt }]}>
              {name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Content ───────────────────────────────────────── */}
      <ScrollView
        style={{ flex:1 }}
        contentContainerStyle={{ padding:16, paddingBottom:50 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
        showsVerticalScrollIndicator={false}>

        {/* ════════════ TAB 0: OVERVIEW ════════════ */}
        {tab === 0 && (
          <View>
            {/* Stat cards */}
            <Text style={[s.sectionTitle, { color: C.text }]}>📊 App Statistics</Text>
            <View style={s.statGrid}>
              <StatCard icon="👥" label="Total Users"    value={String(totalUsers)} color="#6366f1" C={C} />
              <StatCard icon="📝" label="Total Notes"    value={String(totalNotes)} color="#10b981" C={C} />
              <StatCard icon="📈" label="Avg Notes/User" value={avgNotes}           color="#f59e0b" C={C} />
              <StatCard icon="🏆" label="Most Active"    value={mostActive}         color="#ec4899" C={C} small />
            </View>

            {/* Recent users */}
            <Text style={[s.sectionTitle, { color: C.text, marginTop:24 }]}>🕐 Recent Registrations</Text>
            {Object.entries(users)
              .sort((a, b) => new Date(b[1].createdAt) - new Date(a[1].createdAt))
              .slice(0, 5)
              .map(([uname, info]) => (
                <View key={uname} style={[s.row, { backgroundColor: C.card, borderColor: C.border }]}>
                  <Avatar name={info.displayName || uname} color={C.accent} />
                  <View style={{ flex:1 }}>
                    <Text style={[s.rowName, { color: C.text  }]}>{info.displayName}</Text>
                    <Text style={[s.rowSub,  { color: C.muted }]}>@{uname} · {formatDate(info.createdAt)}</Text>
                  </View>
                </View>
              ))}

            {/* Recent notes */}
            <Text style={[s.sectionTitle, { color: C.text, marginTop:24 }]}>📝 Recent Notes</Text>
            {allNotes.slice(0, 5).map(note => (
              <View key={note.id} style={[s.row, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={{ fontSize:24, marginRight:12 }}>📄</Text>
                <View style={{ flex:1 }}>
                  <Text style={[s.rowName, { color: C.text  }]} numberOfLines={1}>{note.title || 'Untitled'}</Text>
                  <Text style={[s.rowSub,  { color: C.muted }]}>@{note.owner} · {formatDate(note.updatedAt)}</Text>
                </View>
              </View>
            ))}

            {totalUsers === 0 && (
              <View style={s.emptyBox}>
                <Text style={{ fontSize:48 }}>📭</Text>
                <Text style={[s.emptyTxt, { color: C.muted }]}>No registered users yet</Text>
              </View>
            )}
          </View>
        )}

        {/* ════════════ TAB 1: USERS ════════════ */}
        {tab === 1 && (
          <View>
            <SearchBar value={userSearch} onChange={setUserSearch} placeholder="Search users…" C={C} />
            <Text style={[s.countTxt, { color: C.muted }]}>
              {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}
            </Text>

            {filteredUsers.length === 0
              ? <EmptyState icon="👻" msg="No users found" C={C} />
              : filteredUsers.map(([uname, info]) => {
                  const noteCount = allNotes.filter(n => n.owner === uname).length;
                  return (
                    <View key={uname} style={[s.userCard, { backgroundColor: C.card, borderColor: C.border }]}>
                      <View style={s.userCardTop}>
                        <Avatar name={info.displayName || uname} color={C.accent} />
                        <View style={{ flex:1 }}>
                          <Text style={[s.rowName, { color: C.text  }]}>{info.displayName}</Text>
                          <Text style={[s.rowSub,  { color: C.muted }]}>@{uname}</Text>
                        </View>
                        <TouchableOpacity style={s.delBtn} onPress={() => deleteUser(uname)}>
                          <Text style={{ fontSize:18 }}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                      <View style={[s.userCardFoot, { borderTopColor: C.border }]}>
                        <Text style={[s.meta, { color: C.muted }]}>📝 {noteCount} note{noteCount !== 1 ? 's' : ''}</Text>
                        <Text style={[s.meta, { color: C.muted }]}>📅 {formatDate(info.createdAt)}</Text>
                      </View>
                    </View>
                  );
                })}
          </View>
        )}

        {/* ════════════ TAB 2: NOTES ════════════ */}
        {tab === 2 && (
          <View>
            <SearchBar value={noteSearch} onChange={setNoteSearch} placeholder="Search notes or username…" C={C} />
            <Text style={[s.countTxt, { color: C.muted }]}>
              {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
            </Text>

            {filteredNotes.length === 0
              ? <EmptyState icon="📭" msg="No notes found" C={C} />
              : filteredNotes.map(note => (
                  <View key={note.id} style={[s.noteCard, { backgroundColor: C.card, borderColor: C.border }]}>
                    <View style={s.noteCardTop}>
                      <Text style={[s.rowName, { color: C.text, flex:1, marginRight:8 }]} numberOfLines={1}>
                        {note.title || 'Untitled Note'}
                      </Text>
                      <TouchableOpacity style={s.delBtn} onPress={() => deleteNote(note)}>
                        <Text style={{ fontSize:18 }}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={[s.notePreview, { color: C.muted }]} numberOfLines={2}>
                      {note.content || 'No content…'}
                    </Text>
                    <View style={[s.noteCardFoot, { borderTopColor: C.border }]}>
                      <Text style={[s.meta, { color: C.muted }]}>👤 @{note.owner}</Text>
                      <Text style={[s.meta, { color: C.muted }]}>🕐 {formatDate(note.updatedAt)}</Text>
                    </View>
                  </View>
                ))}
          </View>
        )}

      </ScrollView>
    </View>
  );
}

// ── Small sub-components ──────────────────────────────────────

function StatCard({ icon, label, value, color, C, small }) {
  return (
    <View style={[s.statCard, { backgroundColor: C.card, borderColor: C.border }]}>
      <Text style={[s.statIcon, { color }]}>{icon}</Text>
      <Text style={[s.statValue, { color: C.text, fontSize: small ? 13 : 26 }]}>{value}</Text>
      <Text style={[s.statLabel, { color: C.muted }]}>{label}</Text>
    </View>
  );
}

function Avatar({ name, color }) {
  return (
    <View style={[s.avatar, { backgroundColor: color }]}>
      <Text style={s.avatarTxt}>{name[0].toUpperCase()}</Text>
    </View>
  );
}

function SearchBar({ value, onChange, placeholder, C }) {
  return (
    <View style={[s.searchBox, { backgroundColor: C.card, borderColor: C.border }]}>
      <Text style={{ fontSize:16, marginRight:8 }}>🔍</Text>
      <TextInput
        style={[s.searchInp, { color: C.text }]}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        value={value}
        onChangeText={onChange}
      />
      {value.length > 0 &&
        <TouchableOpacity onPress={() => onChange('')}>
          <Text style={{ color: C.muted, fontSize:18 }}>✕</Text>
        </TouchableOpacity>}
    </View>
  );
}

function EmptyState({ icon, msg, C }) {
  return (
    <View style={s.emptyBox}>
      <Text style={{ fontSize:48 }}>{icon}</Text>
      <Text style={[s.emptyTxt, { color: C.muted }]}>{msg}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────
const s = StyleSheet.create({
  root:   { flex:1 },
  center: { flex:1, justifyContent:'center', alignItems:'center' },

  header:     { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingTop:52, paddingBottom:14, paddingHorizontal:20, borderBottomWidth:1 },
  headerApp:  { fontSize:12, fontWeight:'500' },
  headerTitle:{ fontSize:20, fontWeight:'800' },
  iconBtn:    { width:40, height:40, borderRadius:20, justifyContent:'center', alignItems:'center' },

  tabBar: { flexDirection:'row', paddingHorizontal:12, paddingVertical:10, gap:8, borderBottomWidth:1 },
  tabBtn: { flex:1, paddingVertical:8, borderRadius:10, alignItems:'center' },
  tabTxt: { fontSize:11, fontWeight:'700' },

  sectionTitle: { fontSize:16, fontWeight:'700', marginBottom:12 },

  statGrid: { flexDirection:'row', flexWrap:'wrap', gap:12 },
  statCard: { width:'47%', borderRadius:16, padding:16, borderWidth:1, alignItems:'center', minHeight:100, justifyContent:'center' },
  statIcon:  { fontSize:28, marginBottom:6 },
  statValue: { fontWeight:'800' },
  statLabel: { fontSize:12, marginTop:4, fontWeight:'600', textAlign:'center' },

  row:     { flexDirection:'row', alignItems:'center', borderRadius:14, padding:12, marginBottom:8, borderWidth:1 },
  rowName: { fontSize:15, fontWeight:'700' },
  rowSub:  { fontSize:12, marginTop:2 },
  avatar:  { width:40, height:40, borderRadius:20, justifyContent:'center', alignItems:'center', marginRight:12 },
  avatarTxt:{ color:'#fff', fontWeight:'800', fontSize:16 },

  userCard:     { borderRadius:16, borderWidth:1, marginBottom:12, overflow:'hidden' },
  userCardTop:  { flexDirection:'row', alignItems:'center', padding:14 },
  userCardFoot: { flexDirection:'row', justifyContent:'space-between', paddingHorizontal:14, paddingVertical:10, borderTopWidth:1 },

  noteCard:     { borderRadius:16, borderWidth:1, marginBottom:12, overflow:'hidden' },
  noteCardTop:  { flexDirection:'row', justifyContent:'space-between', alignItems:'center', padding:14 },
  notePreview:  { fontSize:13, lineHeight:20, paddingHorizontal:14, paddingBottom:10 },
  noteCardFoot: { flexDirection:'row', justifyContent:'space-between', paddingHorizontal:14, paddingVertical:10, borderTopWidth:1 },

  delBtn: { width:36, height:36, borderRadius:10, backgroundColor:'#fee2e2', justifyContent:'center', alignItems:'center' },
  meta:   { fontSize:12 },
  countTxt: { fontSize:12, marginBottom:12 },

  searchBox: { flexDirection:'row', alignItems:'center', borderRadius:14, paddingHorizontal:16, paddingVertical:10, marginBottom:8, borderWidth:1 },
  searchInp: { flex:1, fontSize:15 },

  emptyBox: { alignItems:'center', paddingTop:50 },
  emptyTxt: { fontSize:16, fontWeight:'600', marginTop:10 },
});
