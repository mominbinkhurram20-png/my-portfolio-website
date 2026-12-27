'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type ThemeMode = 'dark' | 'light';
export type ColorPreset = 'lime' | 'red' | 'indigo' | 'amber';

export interface PresetOption {
  id: ColorPreset;
  name: string;
  primary: string;
  secondary: string;
}

export const COLOR_PRESETS: PresetOption[] = [
  { id: 'lime', name: 'Electric Lime', primary: '#C6FF00', secondary: '#00E5FF' },
  { id: 'red', name: 'Signal Red', primary: '#FF3B30', secondary: '#FF7A70' },
  { id: 'indigo', name: 'Electric Indigo', primary: '#6366F1', secondary: '#38BDF8' },
  { id: 'amber', name: 'Amber Gold', primary: '#F59E0B', secondary: '#FB7185' },
];

interface ThemeContextValue {
  theme: ThemeMode;
  preset: ColorPreset;
  toggleTheme: () => void;
  setPreset: (preset: ColorPreset) => void;
  cyclePreset: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  preset: 'lime',
  toggleTheme: () => {},
  setPreset: () => {},
  cyclePreset: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [preset, setPresetState] = useState<ColorPreset>('lime');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('portfolio-theme') as ThemeMode | null;
    const savedPreset = window.localStorage.getItem('portfolio-preset') as ColorPreset | null;

    const initialTheme: ThemeMode = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark';
    const initialPreset: ColorPreset =
      savedPreset && COLOR_PRESETS.some((p) => p.id === savedPreset) ? savedPreset : 'lime';

    setTheme(initialTheme);
    setPresetState(initialPreset);
    document.documentElement.setAttribute('data-theme', initialTheme);
    document.documentElement.setAttribute('data-preset', initialPreset);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      window.localStorage.setItem('portfolio-theme', next);
      return next;
    });
  };

  const setPreset = (next: ColorPreset) => {
    setPresetState(next);
    document.documentElement.setAttribute('data-preset', next);
    window.localStorage.setItem('portfolio-preset', next);
  };

  const cyclePreset = () => {
    const idx = COLOR_PRESETS.findIndex((p) => p.id === preset);
    const next = COLOR_PRESETS[(idx + 1) % COLOR_PRESETS.length].id;
    setPreset(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, preset, toggleTheme, setPreset, cyclePreset }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
