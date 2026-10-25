/**
 * Client-side in-memory cache with Stale-While-Revalidate (SWR) support.
 * Eliminates repeated full-screen loading spinners when switching between features
 * (Kanban Board, Issues Directory, Sprint Planning, Analytics, Dashboard, Team).
 */

class MemoryCache {
  constructor() {
    this.store = new Map();
    this.subscribers = new Map();
  }

  /**
   * Retrieve cached data if present and unexpired.
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (entry.ttl && Date.now() - entry.timestamp > entry.ttl) {
      this.store.delete(key);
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
   * Save data into cache with optional TTL (default: 10 minutes).
   */
  set(key, data, ttl = 10 * 60 * 1000) {
    this.store.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
    this.notify(key, data);
  }

  /**
   * Remove a specific cache key.
   */
  delete(key) {
    this.store.delete(key);
    this.notify(key, null);
  }

  /**
   * Invalidate all keys matching a prefix or pattern.
   */
  invalidatePrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
        this.notify(key, null);
      }
    }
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
  }
}

export const appCache = new MemoryCache();
