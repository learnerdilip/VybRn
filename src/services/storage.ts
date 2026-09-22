import AsyncStorage from "@react-native-async-storage/async-storage";

type Listener = () => void;

const DEFAULT_KEYS = ["vyb-onboarding-v1", "vyb-journey-v2", "vyb-demo-v1"];

class MemoryBackedStorage {
  private cache = new Map<string, string>();
  private listeners = new Map<string, Set<Listener>>();
  private initialized = false;

  constructor() {
    this.init(DEFAULT_KEYS);
  }

  async init(keys: string[]) {
    if (this.initialized) return;
    try {
      const entries = await AsyncStorage.multiGet(keys);
      for (const [key, value] of entries) {
        if (value !== null) {
          this.cache.set(key, value);
        }
      }
    } catch {
      // fallback to in-memory
    }
    this.initialized = true;
    this.emitAll();
  }

  getItem(key: string): string | null {
    return this.cache.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.cache.set(key, value);
    this.emit(key);
    AsyncStorage.setItem(key, value).catch(() => {});
  }

  removeItem(key: string) {
    this.cache.delete(key);
    this.emit(key);
    AsyncStorage.removeItem(key).catch(() => {});
  }

  clear() {
    this.cache.clear();
    this.emitAll();
    AsyncStorage.clear().catch(() => {});
  }

  subscribe(key: string, listener: Listener): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    const set = this.listeners.get(key)!;
    set.add(listener);
    return () => set.delete(listener);
  }

  private emit(key: string) {
    const set = this.listeners.get(key);
    if (set) {
      for (const listener of set) {
        listener();
      }
    }
  }

  private emitAll() {
    for (const set of this.listeners.values()) {
      for (const listener of set) {
        listener();
      }
    }
  }
}

export const appStorage = new MemoryBackedStorage();
