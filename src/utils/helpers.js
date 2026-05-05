// src/utils/helpers.js

export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).substr(2, 9);

export const formatDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
};
