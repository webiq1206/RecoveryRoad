import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { registerAccountDeletionResetHandler } from '../core/accountDeletionReset';
import { saveQuickEntry, type QuickEntry } from '../utils/previewRecovery';

const key = 'recovery_preview_quick_checkins';
type State = {
  entries: QuickEntry[];
  ready: boolean;
  load: () => Promise<void>;
  save: (entry: QuickEntry) => Promise<void>;
};
export const useQuickCheckInStore = create<State>((set, get) => ({
  entries: [],
  ready: false,
  load: async () => {
    if (get().ready) return;
    const raw = await AsyncStorage.getItem(key);
    if (!get().ready) set({ entries: raw ? JSON.parse(raw) : [], ready: true });
  },
  save: async (entry) => {
    if (!get().ready) await get().load();
    const entries = saveQuickEntry(get().entries, entry);
    await AsyncStorage.setItem(key, JSON.stringify(entries));
    set({ entries, ready: true });
  },
}));
registerAccountDeletionResetHandler(async () => {
  await AsyncStorage.removeItem(key);
  useQuickCheckInStore.setState({ entries: [], ready: true });
});
