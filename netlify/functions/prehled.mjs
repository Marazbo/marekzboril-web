import { souhrn } from '../lib/souhrn.mjs';
import { getStore } from '@netlify/blobs';

// Pouze plánovaná funkce. Žádné čtení statistik přes HTTP ani výpis do logu.
export const config = { schedule: '15 5 * * 1' };

export default async function () {
  if (process.env.CONTEXT && process.env.CONTEXT !== 'production') return;
  const store = getStore({name:'mz-soucty',consistency:'strong'});
  await store.setJSON('prehled.json',await souhrn(store,Date.now()));
}
