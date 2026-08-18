import React, { createContext, useContext } from 'react';
import { Theme } from '../types';

export const defaultTheme: Theme = {
  primary: '#0F172A',
  accent: '#1E3A8A',
  green: '#10B981',
  gold: '#A16207',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  muted: '#64748B',
};

export function buildTheme(primaryColor?: string, accentColor?: string): Theme {
  return {
    ...defaultTheme,
    ...(primaryColor ? { primary: primaryColor } : {}),
    ...(accentColor ? { accent: accentColor } : {}),
  };
}

export const ThemeContext = createContext<Theme>(defaultTheme);

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
