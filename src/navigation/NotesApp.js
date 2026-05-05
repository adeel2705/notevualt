// src/navigation/NotesApp.js

import React, { useState } from 'react';
import NotesListScreen  from '../screens/NotesListScreen';
import AddEditNoteScreen from '../screens/AddEditNoteScreen';

export default function NotesApp({ currentUser, darkMode, toggleDarkMode, onLogout }) {
  const [screen,         setScreen]         = useState('list');
  const [editingNote,    setEditingNote]    = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const goToAdd  = ()     => { setEditingNote(null); setScreen('addEdit'); };
  const goToEdit = (note) => { setEditingNote(note); setScreen('addEdit'); };
  const goToList = ()     => {
    setEditingNote(null);
    setRefreshTrigger(t => t + 1);
    setScreen('list');
  };

  if (screen === 'addEdit') {
    return (
      <AddEditNoteScreen
        currentUser={currentUser}
        existingNote={editingNote}
        onSave={goToList}
        onBack={goToList}
        darkMode={darkMode}
      />
    );
  }

  return (
    <NotesListScreen
      currentUser={currentUser}
      darkMode={darkMode}
      toggleDarkMode={toggleDarkMode}
      onLogout={onLogout}
      onAddNote={goToAdd}
      onEditNote={goToEdit}
      refreshTrigger={refreshTrigger}
    />
  );
}
