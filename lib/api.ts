import {
  RatesResponse,
  Article,
  BrokerConfig,
  LeadPayload,
} from '../types';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'https://nordaux.com';

async function fetchJSON<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

export async function getRates(): Promise<RatesResponse> {
  return fetchJSON<RatesResponse>('/api/rates');
}

export async function getArticles(): Promise<Article[]> {
  return fetchJSON<Article[]>('/api/articles');
}

export async function searchArticles(q: string): Promise<Article[]> {
  const encoded = encodeURIComponent(q);
  return fetchJSON<Article[]>(`/api/articles/search?q=${encoded}`);
}

export async function getBroker(code: string): Promise<BrokerConfig> {
  return fetchJSON<BrokerConfig>(`/api/broker/${encodeURIComponent(code)}`);
}

export async function submitCalculationLead(payload: LeadPayload): Promise<void> {
  await fetchJSON<void>('/api/leads/calculation', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
