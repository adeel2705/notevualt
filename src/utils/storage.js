// ============================================================
// src/utils/storage.js
// Works on Web (localStorage) + Android/iOS (AsyncStorage)
// Falls back to in-memory if both unavailable
// ============================================================

import { Platform } from 'react-native';

const mem = {};

let _AS = null;
const getAS = () => {
  if (_AS) return _AS;
  try {
    _AS = require('@react-native-async-storage/async-storage').default;
  } catch (_) { _AS = null; }
  return _AS;
};

export const Storage = {
  getItem: async (key) => {
    try {
      if (Platform.OS === 'web') return window.localStorage.getItem(key);
      const AS = getAS();
      if (AS) { const v = await AS.getItem(key); if (v !== null) mem[key] = v; return v; }
      return mem[key] ?? null;
    } catch { return mem[key] ?? null; }
  },
  setItem: async (key, value) => {
    mem[key] = value;
    try {
      if (Platform.OS === 'web') { window.localStorage.setItem(key, value); return; }
      const AS = getAS();
      if (AS) await AS.setItem(key, value);
    } catch { /* memory already saved */ }
  },
  removeItem: async (key) => {
    delete mem[key];
    try {
      if (Platform.OS === 'web') { window.localStorage.removeItem(key); return; }
      const AS = getAS();
      if (AS) await AS.removeItem(key);
    } catch { /* already removed */ }
  },
};
