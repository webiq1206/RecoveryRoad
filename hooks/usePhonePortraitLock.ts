import { useEffect, useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

const LARGE_SCREEN_MIN_DP = 600;
const rotationRequests = new Set<symbol>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const rotationRequested = () => rotationRequests.size > 0;

/** Allow system rotation while an expanded view is active, without forcing landscape. */
export function useAllowPhoneRotation(active: boolean) {
  useEffect(() => {
    if (!active || Platform.OS === 'web') return;
    const token = Symbol();
    rotationRequests.add(token);
    listeners.forEach(listener => listener());
    return () => {
      rotationRequests.delete(token);
      listeners.forEach(listener => listener());
    };
  }, [active]);
}

/** Normal phone screens stay portrait. Tablets, foldables and expanded Trends may rotate. */
export function usePhonePortraitLock() {
  const { width, height } = useWindowDimensions();
  const allowRotation = useSyncExternalStore(subscribe, rotationRequested, () => false);
  const portraitOnly = !allowRotation && Math.min(width, height) < LARGE_SCREEN_MIN_DP;

  useEffect(() => {
    if (Platform.OS === 'web' || !requireOptionalNativeModule('ExpoScreenOrientation')) return;
    let cancelled = false;
    void (async () => {
      const ScreenOrientation = await import('expo-screen-orientation');
      if (cancelled) return;
      if (portraitOnly) {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      } else {
        await ScreenOrientation.unlockAsync();
      }
    })().catch(() => { /* Device or OS may not allow orientation changes. */ });
    return () => { cancelled = true; };
  }, [portraitOnly]);
}
