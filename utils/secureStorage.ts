import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '../core/persistence/privateStorage';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

const ENCRYPTION_KEY_STORE = 'ro_encryption_key';
const SECURE_PREFIX = 'secure_';

const FORMAT = 'json-v2:';

async function hashData(data: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, data);
}

// Read-only compatibility for pre-19 security preferences. Never generate a
// replacement key for existing records or silently switch off a stored lock.
async function readPrevious(value: string) {
  const key = Platform.OS === 'web'
    ? localStorage.getItem(ENCRYPTION_KEY_STORE)
    : await SecureStore.getItemAsync(ENCRYPTION_KEY_STORE);
  if (!key) throw new Error('Previous settings are unavailable');
  const decoded = atob(value);
  let result = '';
  for (let i = 0; i < decoded.length; i++) {
    result += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return decodeURIComponent(result);
}

export async function secureSet(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(SECURE_PREFIX + key, FORMAT + value);
}

export async function secureGet(key: string): Promise<string | null> {
  const stored = await AsyncStorage.getItem(SECURE_PREFIX + key);
  if (stored?.startsWith(FORMAT)) return stored.slice(FORMAT.length);
  const previous = stored === null ? await AsyncStorage.getItem(key) : await readPrevious(stored);
  if (previous === null) return null;
  JSON.parse(previous);
  await secureSet(key, previous);
  await AsyncStorage.removeItem(key);
  return previous;
}

export async function secureDelete(key: string, throwOnError = false): Promise<void> {
  try {
    await AsyncStorage.removeItem(SECURE_PREFIX + key);
    await AsyncStorage.removeItem(key);
  } catch (error) {
    if (throwOnError) throw error;
  }
}

export async function secureSetJSON<T>(key: string, value: T): Promise<void> {
  const json = JSON.stringify(value);
  await secureSet(key, json);
}

export async function secureGetJSON<T>(key: string): Promise<T | null> {
  const json = await secureGet(key);
  return json === null ? null : JSON.parse(json) as T;
}

export async function storePIN(pin: string): Promise<void> {
  const hashed = await hashData(pin + '_recovery_one_salt');
  if (Platform.OS !== 'web') {
    await SecureStore.setItemAsync('ro_pin_hash', hashed);
  } else {
    localStorage.setItem('ro_pin_hash', hashed);
  }
}

export async function verifyPIN(pin: string): Promise<boolean> {
  const hashed = await hashData(pin + '_recovery_one_salt');
  let stored: string | null = null;
  if (Platform.OS !== 'web') {
    stored = await SecureStore.getItemAsync('ro_pin_hash');
  } else {
    stored = localStorage.getItem('ro_pin_hash');
  }
  return stored === hashed;
}

export async function hasPIN(): Promise<boolean> {
  if (Platform.OS !== 'web') {
    const pin = await SecureStore.getItemAsync('ro_pin_hash');
    return pin !== null;
  } else {
    return localStorage.getItem('ro_pin_hash') !== null;
  }
}

export async function removePIN(): Promise<void> {
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync('ro_pin_hash');
  } else {
    localStorage.removeItem('ro_pin_hash');
  }
}

export async function generateSessionId(): Promise<string> {
  return Crypto.randomUUID();
}

export async function anonymizeId(id: string): Promise<string> {
  return await hashData(id + '_anonymize');
}

export { hashData };
