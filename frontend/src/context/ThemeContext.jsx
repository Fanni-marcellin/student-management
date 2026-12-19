// src/context/ThemeContext.jsx
// Mode d'affichage (système / clair / sombre) + couleur du thème, mémorisés dans localStorage.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Teintes Tailwind (RGB) 50 → 800 pour chaque couleur proposée.
export const THEME_COLORS = [
  { id: 'blue', label: 'Bleu', hex: '#2563eb', shades: { 50: '239 246 255', 100: '219 234 254', 200: '191 219 254', 300: '147 197 253', 400: '96 165 250', 500: '59 130 246', 600: '37 99 235', 700: '29 78 216', 800: '30 64 175' } },
  { id: 'deep', label: 'Violet profond', hex: '#581c87', shades: { 50: '250 245 255', 100: '243 232 255', 200: '233 213 255', 300: '216 180 254', 400: '192 132 252', 500: '126 34 206', 600: '107 33 168', 700: '88 28 135', 800: '74 24 112' } },
  { id: 'pink', label: 'Rose', hex: '#db2777', shades: { 50: '253 242 248', 100: '252 231 243', 200: '251 207 232', 300: '249 168 212', 400: '244 114 182', 500: '236 72 153', 600: '219 39 119', 700: '190 24 93', 800: '157 23 77' } },
  { id: 'purple', label: 'Violet', hex: '#9333ea', shades: { 50: '250 245 255', 100: '243 232 255', 200: '233 213 255', 300: '216 180 254', 400: '192 132 252', 500: '168 85 247', 600: '147 51 234', 700: '126 34 206', 800: '107 33 168' } },
  { id: 'softpink', label: 'Rose clair', hex: '#f9a8d4', shades: { 50: '253 242 248', 100: '252 231 243', 200: '251 207 232', 300: '249 168 212', 400: '244 114 182', 500: '240 98 165', 600: '236 72 153', 700: '219 39 119', 800: '190 24 93' } },
];

export const THEME_MODES = ['system', 'light', 'dark'];
const DEFAULT_COLOR = 'blue';

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible */
  }
};

const systemPrefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;

const resolveMode = (mode) => (mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode);

function applyMode(mode) {
  const resolved = resolveMode(mode);
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
  return resolved;
}

function applyColor(colorId) {
  const color = THEME_COLORS.find((c) => c.id === colorId) || THEME_COLORS.find((c) => c.id === DEFAULT_COLOR);
  const root = document.documentElement;
  Object.entries(color.shades).forEach(([shade, rgb]) => root.style.setProperty(`--theme-${shade}`, rgb));
  root.dataset.themeColor = color.id;
  return color;
}

// Appliqué dès le chargement du module, avant le premier rendu (aucun « flash » de couleur).
const initialMode = THEME_MODES.includes(read('theme-mode', 'system')) ? read('theme-mode', 'system') : 'system';
const storedColor = read('theme-color', DEFAULT_COLOR);
const initialColor = THEME_COLORS.some((c) => c.id === storedColor) ? storedColor : DEFAULT_COLOR;
applyMode(initialMode);
applyColor(initialColor);

const ThemeContext = createContext(undefined);

export const ThemeProvider = ({ children }) => {
  const [mode, setModeState] = useState(initialMode);
  const [colorId, setColorState] = useState(initialColor);
  const [resolved, setResolved] = useState(() => resolveMode(initialMode));

  const setMode = useCallback((next) => {
    if (!THEME_MODES.includes(next)) return;
    write('theme-mode', next);
    setModeState(next);
  }, []);

  const setColor = useCallback((next) => {
    write('theme-color', next);
    setColorState(next);
  }, []);

  useEffect(() => {
    setResolved(applyMode(mode));
    if (mode !== 'system') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolved(applyMode('system'));
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [mode]);

  useEffect(() => {
    applyColor(colorId);
  }, [colorId]);

  const value = useMemo(
    () => ({
      mode,
      setMode,
      resolved,
      color: THEME_COLORS.find((c) => c.id === colorId) || THEME_COLORS[0],
      setColor,
      colors: THEME_COLORS,
    }),
    [mode, setMode, resolved, colorId, setColor]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme doit être utilisé dans un <ThemeProvider>');
  return context;
};
