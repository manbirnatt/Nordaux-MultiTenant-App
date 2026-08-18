import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getArticles, searchArticles } from '../lib/api';
import { Article } from '../types';

const CACHE_KEY = 'nordaux_articles_cache';
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

interface CacheEntry {
  data: Article[];
  savedAt: number;
}

interface UseArticlesResult {
  articles: Article[];
  loading: boolean;
  error: string | null;
  search: (q: string) => void;
  query: string;
  refresh: () => Promise<void>;
}

export function useArticles(): UseArticlesResult {
  const [all, setAll] = useState<Article[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadAll = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    if (!forceRefresh) {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const entry: CacheEntry = JSON.parse(raw);
          if (Date.now() - entry.savedAt < CACHE_TTL_MS) {
            setAll(entry.data);
            setArticles(entry.data);
            setLoading(false);
            return;
          }
        }
      } catch {
        // ignore
      }
    }

    try {
      const fresh = await getArticles();
      setAll(fresh);
      setArticles(fresh);
      const entry: CacheEntry = { data: fresh, savedAt: Date.now() };
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(entry));
    } catch {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const entry: CacheEntry = JSON.parse(raw);
          setAll(entry.data);
          setArticles(entry.data);
          setError('Using cached articles.');
        } else {
          setError('Could not load articles.');
        }
      } catch {
        setError('Could not load articles.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const search = useCallback((q: string) => {
    setQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim()) {
      setArticles(all);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchArticles(q);
        setArticles(results);
      } catch {
        // fallback to local filter
        const lower = q.toLowerCase();
        setArticles(all.filter(a =>
          a.title.toLowerCase().includes(lower) ||
          a.category.toLowerCase().includes(lower) ||
          a.description.toLowerCase().includes(lower)
        ));
      }
    }, 350);
  }, [all]);

  const refresh = useCallback(() => loadAll(true), [loadAll]);

  return { articles, loading, error, search, query, refresh };
}
