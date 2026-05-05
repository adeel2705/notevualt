// ============================================================
// App.js  —  NoteVaullt  (Admin Dashboard included)
// Admin login  →  username: admin  |  password: admin123
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  View, Text, ActivityIndicator, StyleSheet, StatusBar,
} from 'react-native';
import { Storage } from './src/utils/storage';
import AuthStack    from './src/navigation/AuthStack';
import NotesApp     from './src/navigation/NotesApp';
import AdminDashboard from './src/screens/AdminDashboard';

// ── Change these if you want a different admin password ──────
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [darkMode,    setDarkMode]    = useState(false);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => { init(); }, []);

  const init = async () => {
    try {
      const u = await Storage.getItem('nv_currentUser');
      const d = await Storage.getItem('nv_darkMode');
      if (u) setCurrentUser(JSON.parse(u));
      if (d) setDarkMode(JSON.parse(d));
    } catch (e) { console.log('init error', e); }
    setLoading(false);
  };

  const handleLogin = async (user) => {
    await Storage.setItem('nv_currentUser', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    await Storage.removeItem('nv_currentUser');
    setCurrentUser(null);
  };

  const toggleDarkMode = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await Storage.setItem('nv_darkMode', JSON.stringify(next));
  };

  if (loading) {
    return (
      <View style={s.splash}>
        <Text style={s.splashEmoji}>📝</Text>
        <Text style={s.splashTitle}>NoteVaullt</Text>
        <ActivityIndicator color="#6366f1" size="large" style={{ marginTop: 20 }} />
      </View>
    );
  }

  const isAdmin = currentUser?.isAdmin === true;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={darkMode ? '#0f0f1a' : '#f0f4ff'}
      />

      {!currentUser ? (
        <AuthStack
          onLogin={handleLogin}
          darkMode={darkMode}
          adminUsername={ADMIN_USERNAME}
          adminPassword={ADMIN_PASSWORD}
        />
      ) : isAdmin ? (
        <AdminDashboard
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onLogout={handleLogout}
        />
      ) : (
        <NotesApp
          currentUser={currentUser}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onLogout={handleLogout}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  splash: { flex:1, backgroundColor:'#f0f4ff', justifyContent:'center', alignItems:'center' },
  splashEmoji: { fontSize: 64, marginBottom: 12 },
  splashTitle: { fontSize: 28, fontWeight: '800', color: '#6366f1', letterSpacing: 1 },
});
