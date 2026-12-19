type Store = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
  removeItem(key: string): Promise<void>;
  multiRemove(keys: readonly string[]): Promise<void>;
};
type Codec = {
  seal(name: string, value: string): Promise<string>;
  open(name: string, value: string): Promise<string>;
};
const prefix = 'rr:aes1:';
const marker = 'rr:protected-records:1';

export function protectedRecords(db: Store, getCodec: (allowCreation: boolean) => Promise<Codec>) {
  // AsyncStorage belongs to this app. Keep key names stable for existing stores and deletion.
  // Commit the marker last. If interrupted, authenticate finished rows and resume the rest.
  async function initialize() {
    const check = await db.getItem(marker);
    const names = check === null ? await db.getAllKeys() : [];
    let fresh = check === null;
    for (const name of names) {
      if ((await db.getItem(name))?.startsWith(prefix)) { fresh = false; break; }
    }
    const codec = await getCodec(fresh);
    async function read(name: string, raw: string) {
      if (!raw.startsWith(prefix)) throw new Error('Unprotected record');
      return codec.open(name, raw.slice(prefix.length));
    }
    async function write(name: string, value: string) {
      await db.setItem(name, prefix + await codec.seal(name, value));
    }
    if (check === null) {
      for (const name of names) {
        const raw = await db.getItem(name);
        if (raw === null) continue;
        if (raw.startsWith(prefix)) await read(name, raw);
        else await write(name, raw);
      }
      await write(marker, 'ready');
    } else if (await read(marker, check) !== 'ready') {
      throw new Error('Private storage unavailable');
    }
    return { read, write };
  }
  let pending: ReturnType<typeof initialize> | undefined;
  function ready() {
    return pending ??= initialize().catch(error => { pending = undefined; throw error; });
  }
  return {
    async getItem(name: string) {
      const { read } = await ready();
      const raw = await db.getItem(name);
      return raw === null ? null : read(name, raw);
    },
    async setItem(name: string, value: string) {
      return (await ready()).write(name, value);
    },
    async removeItem(name: string) {
      await ready();
      return db.removeItem(name);
    },
    async multiRemove(names: readonly string[]) {
      await ready();
      return db.multiRemove(names.filter(name => name !== marker));
    },
    async getAllKeys() {
      await ready();
      return (await db.getAllKeys()).filter(name => name !== marker);
    },
  };
}
