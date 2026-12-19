import raw from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESKeySize, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { decodeProtectedValue, protectedRecords } from './protectedRecords';

const keyName = 'rr_records_key_v1';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const encode = (value: string) => new TextEncoder().encode(value);

export default protectedRecords(raw, async allowCreation => {
  let encoded = await SecureStore.getItemAsync(keyName, options);
  if (!encoded) {
    if (!allowCreation) throw new Error('Unlock this device to access protected records');
    const generated = await AESEncryptionKey.generate(AESKeySize.AES256);
    const saved = await generated.encoded('base64');
    await SecureStore.setItemAsync(keyName, saved, options);
    encoded = await SecureStore.getItemAsync(keyName, options);
    if (encoded !== saved) throw new Error('Could not save the protected key');
  }
  const key = await AESEncryptionKey.import(encoded, 'base64');
  return {
    async seal(name, value) {
      // Expo supplies a fresh random nonce and stores it with the GCM tag.
      const data = await aesEncryptAsync(encode(value), key, { additionalData: encode(name) });
      return data.combined('base64');
    },
    async open(name, value) {
      const data = AESSealedData.fromCombined(value);
      const bytes = await aesDecryptAsync(data, key, { additionalData: encode(name) });
      return decodeProtectedValue(bytes, data);
    },
  };
});
