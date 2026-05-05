// src/screens/SignupScreen.js

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { Storage } from '../utils/storage';

const L = { bg:'#f0f4ff', card:'#fff', text:'#1a1a2e', muted:'#8892b0', accent:'#6366f1', inputBg:'#f8f9ff', border:'#e0e7ff' };
const D = { bg:'#0f0f1a', card:'#1a1a2e', text:'#e2e8f0', muted:'#64748b', accent:'#818cf8', inputBg:'#0f172a', border:'#2d3748' };

export default function SignupScreen({ onGoToLogin, onSignupSuccess, darkMode }) {
  const C = darkMode ? D : L;
  const [displayName, setDisplayName] = useState('');
  const [username,    setUsername]    = useState('');
  const [password,    setPassword]    = useState('');
  const [confirm,     setConfirm]     = useState('');
  const [loading,     setLoading]     = useState(false);
  const [showPw,      setShowPw]      = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');

  const handleSignup = async () => {
    setError(''); setSuccess('');
    if (!displayName.trim() || !username.trim() || !password || !confirm) {
      setError('All fields are required!'); return;
    }
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters!'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters!'); return;
    }
    if (password !== confirm) {
      setError('Passwords do not match!'); return;
    }
    setLoading(true);
    try {
      const raw   = await Storage.getItem('nv_users');
      const users = raw ? JSON.parse(raw) : {};
      if (users[username.trim()]) {
        setError('This username is already taken!'); setLoading(false); return;
      }
      users[username.trim()] = {
        displayName: displayName.trim(),
        password,
        createdAt: new Date().toISOString(),
      };
      await Storage.setItem('nv_users', JSON.stringify(users));
      setSuccess('✅ Account created! Taking you to login...');
      setTimeout(() => onSignupSuccess(), 1500);
    } catch { setError('Something went wrong. Please try again.'); }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={[st.container, { backgroundColor: C.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={st.scroll} keyboardShouldPersistTaps="handled">

        <Text style={st.emoji}>📝</Text>
        <Text style={[st.appName, { color: C.accent }]}>NoteVaullt</Text>
        <Text style={[st.sub, { color: C.muted }]}>Create a new account</Text>

        <View style={[st.card, { backgroundColor: C.card }]}>
          <Text style={[st.cardTitle, { color: C.text }]}>Sign Up</Text>

          {!!error   && <View style={st.errBox}><Text style={st.errTxt}>❌ {error}</Text></View>}
          {!!success && <View style={st.okBox}><Text  style={st.okTxt}>{success}</Text></View>}

          <Text style={[st.lbl, { color: C.muted }]}>Full Name</Text>
          <TextInput
            style={[st.inp, { backgroundColor: C.inputBg, color: C.text, borderColor: C.border }]}
            placeholder="e.g. Adeel Ahmed" placeholderTextColor={C.muted}
            value={displayName} onChangeText={t => { setDisplayName(t); setError(''); }}
          />

          <Text style={[st.lbl, { color: C.muted }]}>Username</Text>
          <TextInput
            style={[st.inp, { backgroundColor: C.inputBg, color: C.text, borderColor: C.border }]}
            placeholder="e.g. adeel123" placeholderTextColor={C.muted}
            value={username} onChangeText={t => { setUsername(t); setError(''); }}
            autoCapitalize="none" autoCorrect={false}
          />

          <Text style={[st.lbl, { color: C.muted }]}>Password</Text>
          <View style={[st.pwRow, { backgroundColor: C.inputBg, borderColor: C.border }]}>
            <TextInput
              style={[st.pwInp, { color: C.text }]}
              placeholder="At least 6 characters" placeholderTextColor={C.muted}
              value={password} onChangeText={t => { setPassword(t); setError(''); }}
              secureTextEntry={!showPw}
            />
            <TouchableOpacity onPress={() => setShowPw(p => !p)}>
              <Text style={{ fontSize: 18 }}>{showPw ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[st.lbl, { color: C.muted }]}>Confirm Password</Text>
          <TextInput
            style={[st.inp, { backgroundColor: C.inputBg, color: C.text, borderColor: C.border }]}
            placeholder="Re-enter your password" placeholderTextColor={C.muted}
            value={confirm} onChangeText={t => { setConfirm(t); setError(''); }}
            secureTextEntry={!showPw}
          />

          <TouchableOpacity
            style={[st.btn, { backgroundColor: C.accent }]}
            onPress={handleSignup} disabled={loading} activeOpacity={0.8}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={st.btnTxt}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={onGoToLogin} style={st.linkRow}>
          <Text style={[st.linkTxt, { color: C.muted }]}>
            Already have an account?{'  '}
            <Text style={{ color: C.accent, fontWeight: '700' }}>Log In</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  scroll:    { flexGrow: 1, justifyContent: 'center', padding: 24 },
  emoji:     { fontSize: 64, textAlign: 'center', marginBottom: 8 },
  appName:   { fontSize: 32, fontWeight: '800', textAlign: 'center', letterSpacing: 1 },
  sub:       { fontSize: 14, textAlign: 'center', marginTop: 4, marginBottom: 32 },
  card:      { borderRadius: 20, padding: 24, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
  cardTitle: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  errBox:    { backgroundColor: '#fee2e2', borderRadius: 10, padding: 12, marginBottom: 12 },
  errTxt:    { color: '#dc2626', fontSize: 13, fontWeight: '600' },
  okBox:     { backgroundColor: '#dcfce7', borderRadius: 10, padding: 12, marginBottom: 12 },
  okTxt:     { color: '#16a34a', fontSize: 13, fontWeight: '600' },
  lbl:       { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  inp:       { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15 },
  pwRow:     { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 16 },
  pwInp:     { flex: 1, paddingVertical: 12, fontSize: 15 },
  btn:       { marginTop: 24, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  btnTxt:    { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkRow:   { alignItems: 'center', marginTop: 20 },
  linkTxt:   { fontSize: 14 },
});
