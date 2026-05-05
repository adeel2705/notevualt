// src/navigation/AuthStack.js

import React, { useState } from 'react';
import LoginScreen  from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';

export default function AuthStack({ onLogin, darkMode, adminUsername, adminPassword }) {
  const [screen, setScreen] = useState('login');

  if (screen === 'signup') {
    return (
      <SignupScreen
        onGoToLogin={() => setScreen('login')}
        onSignupSuccess={() => setScreen('login')}
        darkMode={darkMode}
      />
    );
  }

  return (
    <LoginScreen
      onLogin={onLogin}
      onGoToSignup={() => setScreen('signup')}
      darkMode={darkMode}
      adminUsername={adminUsername}
      adminPassword={adminPassword}
    />
  );
}
