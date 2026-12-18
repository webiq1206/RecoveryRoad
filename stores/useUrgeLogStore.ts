import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { registerAccountDeletionResetHandler } from '../core/accountDeletionReset';

export const URGE_LEVELS = ['Mild', 'Moderate', 'Strong'] as const;
export type UrgeLevel = typeof URGE_LEVELS[number];
export type UrgeEntry = { timestamp: string; intensity?: UrgeLevel; note?: string };
const key = 'recovery_preview_urge_log';
let pending: Promise<unknown> = Promise.resolve();
let epoch = 0;

function serialize<T>(run: () => Promise<T>): Promise<T> {
  const next = pending.then(run, run);
  pending = next;
  return next;
}

function parseEntries(raw: string | null): UrgeEntry[] {
  if (raw === null) return [];
  const result: unknown = JSON.parse(raw);
  if (!Array.isArray(result) || result.some((entry) => !entry || typeof entry.timestamp !== 'string')) {
    throw new Error('Unable to read the saved urge log');
  }
  return result as UrgeEntry[];
}

type UrgeLogState = {
  entries: UrgeEntry[];
  ready: boolean;
  load: () => Promise<void>;
  add: (intensity?: UrgeLevel, note?: string) => Promise<void>;
};

export const useUrgeLogStore = create<UrgeLogState>((set, get) => ({
  entries: [],
  ready: false,
  load: async () => {
    const requestedEpoch = epoch;
    return serialize(async () => {
      if (get().ready || epoch !== requestedEpoch) return;
      const entries = parseEntries(await AsyncStorage.getItem(key));
      if (epoch === requestedEpoch) set({ entries, ready: true });
    });
  },
  add: async (intensity, note) => {
    const requestedEpoch = epoch;
    return serialize(async () => {
      if (epoch !== requestedEpoch) return;
      const previous = get().ready ? get().entries : parseEntries(await AsyncStorage.getItem(key));
      if (epoch !== requestedEpoch) return;
      const trimmed = note?.trim().slice(0, 240);
      const entry: UrgeEntry = {
        timestamp: new Date().toISOString(),
        ...(intensity && URGE_LEVELS.includes(intensity) ? { intensity } : {}),
        ...(trimmed ? { note: trimmed } : {}),
      };
      const entries = [entry, ...previous];
      await AsyncStorage.setItem(key, JSON.stringify(entries));
      if (epoch === requestedEpoch) set({ entries, ready: true });
    });
  },
}));

registerAccountDeletionResetHandler(() => {
  ++epoch;
  useUrgeLogStore.setState({ entries: [], ready: false });
  return serialize(async () => {
    await AsyncStorage.removeItem(key);
    useUrgeLogStore.setState({ entries: [], ready: true });
  });
});
