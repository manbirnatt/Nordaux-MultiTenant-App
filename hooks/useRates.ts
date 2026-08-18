import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRates } from '../lib/api';
import { RatesResponse } from '../types';

const CACHE_KEY = 'nordaux_rates_cache';
const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

interface CacheEntry {
  data: RatesResponse;
  savedAt: number;
}

interface UseRatesResult {
  data: RatesResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useRates(): UseRatesResult {
  const [data, setData] = useState<RatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    // Try cache first unless forced
    if (!forceRefresh) {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const entry: CacheEntry = JSON.parse(raw);
          if (Date.now() - entry.savedAt < CACHE_TTL_MS) {
            setData(entry.data);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore cache errors
      }
    }

    // Fetch from API
    try {
      const fresh = await getRates();
      setData(fresh);
      const entry: CacheEntry = { data: fresh, savedAt: Date.now() };
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(entry));
    } catch (err) {
      // On error try stale cache
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const entry: CacheEntry = JSON.parse(raw);
          setData(entry.data);
          setError('Using cached rates — could not reach server.');
        } else {
          setError('Could not load rates. Check your connection.');
        }
      } catch {
        setError('Could not load rates. Check your connection.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, error, refresh };
}
