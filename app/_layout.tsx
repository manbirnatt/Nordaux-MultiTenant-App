import React, { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext, buildTheme, defaultTheme } from '../lib/theme';
import { BrokerConfig, Theme } from '../types';

const BROKER_KEY = 'nordaux_broker_config';

export default function RootLayout() {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    AsyncStorage.getItem(BROKER_KEY)
      .then(raw => {
        if (raw) {
          const broker: BrokerConfig = JSON.parse(raw);
          setTheme(buildTheme(broker.primaryColor, broker.accentColor));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeContext.Provider>
  );
}
