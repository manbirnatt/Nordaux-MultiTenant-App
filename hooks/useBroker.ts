import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBroker } from '../lib/api';
import { BrokerConfig } from '../types';

const STORAGE_KEY = 'nordaux_broker_config';

interface UseBrokerResult {
  broker: BrokerConfig | null;
  loading: boolean;
  error: string | null;
  activate: (code: string) => Promise<void>;
  deactivate: () => Promise<void>;
}

export function useBroker(): UseBrokerResult {
  const [broker, setBroker] = useState<BrokerConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (raw) setBroker(JSON.parse(raw));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activate = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const config = await getBroker(code.trim().toUpperCase());
      setBroker(config);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      setError('Broker code not found. Please check and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const deactivate = useCallback(async () => {
    setBroker(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return { broker, loading, error, activate, deactivate };
}
