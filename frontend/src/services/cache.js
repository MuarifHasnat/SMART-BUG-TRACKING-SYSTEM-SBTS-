/**
 * Client-side in-memory cache with Stale-While-Revalidate (SWR) support.
 * Eliminates repeated full-screen loading spinners when switching between features
 * (Kanban Board, Issues Directory, Sprint Planning, Analytics, Dashboard, Team).
 */

class MemoryCache {
  constructor() {
    this.store = new Map();
    this.subscribers = new Map();
    this.storagePrefix = 'sbts_cache_';
  }

  /**
   * Retrieve cached data if present and unexpired.
   * Checks in-memory Map first, then falls back to localStorage for persistence across reloads/page switches.
   */
  get(key) {
    let entry = this.store.get(key);

    if (!entry) {
      try {
        const stored = window.localStorage.getItem(this.storagePrefix + key);
        if (stored) {
          entry = JSON.parse(stored);
          if (entry && entry.data) {
            this.store.set(key, entry);
          }
        }
      } catch (e) {
        // Fallback gracefully if localStorage is disabled/full
      }
    }

    if (!entry) return null;

    if (entry.ttl && Date.now() - entry.timestamp > entry.ttl) {
      this.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Check if valid cache exists.
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Save data into cache with optional TTL (default: 30 minutes).
   * Persists to both in-memory store and browser localStorage.
   */
  set(key, data, ttl = 30 * 60 * 1000) {
    const entry = {
      data,
      timestamp: Date.now(),
      ttl,
    };
    this.store.set(key, entry);

    try {
      window.localStorage.setItem(this.storagePrefix + key, JSON.stringify(entry));
    } catch (e) {
      // Ignore if quota exceeded
    }

    this.notify(key, data);
  }

  /**
   * Remove a specific cache key.
   */
  delete(key) {
    this.store.delete(key);
    try {
      window.localStorage.removeItem(this.storagePrefix + key);
    } catch (e) {}
    this.notify(key, null);
  }
    this.store.delete(key);
    this.notify(key, null);
  }

  /**
   * Invalidate all keys matching a prefix or pattern.
   */
  invalidatePrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.delete(key);
      }
    }
    try {
      const storagePrefix = this.storagePrefix;
      Object.keys(window.localStorage).forEach((k) => {
        if (k.startsWith(storagePrefix + prefix)) {
          window.localStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }

  /**
   * Helper to update issues array in cache for a given project.
   */
  updateIssues(projectId, updater) {
    const key = `issues_${projectId}`;
    const current = this.get(key) || [];
    const next = typeof updater === 'function' ? updater(current) : updater;
    this.set(key, next);
    return next;
  }

  /**
   * Subscribe to cache updates for real-time synchronization across mounted components.
   */
  subscribe(key, callback) {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    this.subscribers.get(key).add(callback);

    return () => {
      const set = this.subscribers.get(key);
      if (set) {
        set.delete(callback);
        if (set.size === 0) this.subscribers.delete(key);
      }
    };
  }

  notify(key, data) {
    const set = this.subscribers.get(key);
    if (set) {
      set.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error('[Cache Notify Error]', err);
        }
      });
    }
  }

  clear() {
    this.store.clear();
    try {
      const storagePrefix = this.storagePrefix;
      Object.keys(window.localStorage).forEach((k) => {
        if (k.startsWith(storagePrefix)) {
          window.localStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }
}

export const appCache = new MemoryCache();
