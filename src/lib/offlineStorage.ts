import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface TheraLinkDB extends DBSchema {
  'skills': {
    key: string;
    value: {
      id: string;
      name: string;
      description: string;
      category: string;
      instructions: string;
      icon: string | null;
      difficulty: string;
      duration_minutes: number;
      cachedAt: number;
    };
    indexes: { 'by-category': string };
  };
  'emergency-exercises': {
    key: string;
    value: {
      type: 'breathing' | 'grounding' | 'body-scan';
      steps: Array<{
        instruction: string;
        duration: number;
        breatheIn?: boolean;
        breatheOut?: boolean;
        hold?: boolean;
      }>;
      cachedAt: number;
    };
  };
  'pending-checkins': {
    key: string;
    value: {
      id: string;
      mood_int: number;
      stress_int: number;
      reflection_text?: string;
      feeling_tags?: string[];
      created_at: string;
      synced: boolean;
    };
  };
  'cached-checkins': {
    key: string;
    value: {
      id: string;
      mood_int: number;
      stress_int: number;
      reflection_text?: string;
      feeling_tags?: string[];
      created_at: string;
    };
    indexes: { 'by-date': string };
  };
}

const DB_NAME = 'theralink-offline';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<TheraLinkDB> | null = null;

async function getDB(): Promise<IDBPDatabase<TheraLinkDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<TheraLinkDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Skills store
      if (!db.objectStoreNames.contains('skills')) {
        const skillStore = db.createObjectStore('skills', { keyPath: 'id' });
        skillStore.createIndex('by-category', 'category');
      }

      // Emergency exercises store
      if (!db.objectStoreNames.contains('emergency-exercises')) {
        db.createObjectStore('emergency-exercises', { keyPath: 'type' });
      }

      // Pending check-ins store (for offline sync)
      if (!db.objectStoreNames.contains('pending-checkins')) {
        db.createObjectStore('pending-checkins', { keyPath: 'id' });
      }

      // Cached check-ins store
      if (!db.objectStoreNames.contains('cached-checkins')) {
        const checkinStore = db.createObjectStore('cached-checkins', { keyPath: 'id' });
        checkinStore.createIndex('by-date', 'created_at');
      }
    },
  });

  return dbInstance;
}

// Skills operations
export async function cacheSkills(skills: TheraLinkDB['skills']['value'][]) {
  const db = await getDB();
  const tx = db.transaction('skills', 'readwrite');
  const store = tx.objectStore('skills');
  
  for (const skill of skills) {
    await store.put({ ...skill, cachedAt: Date.now() });
  }
  
  await tx.done;
}

export async function getCachedSkills(): Promise<TheraLinkDB['skills']['value'][]> {
  const db = await getDB();
  return db.getAll('skills');
}

export async function getCachedSkillsByCategory(category: string): Promise<TheraLinkDB['skills']['value'][]> {
  const db = await getDB();
  return db.getAllFromIndex('skills', 'by-category', category);
}

// Emergency exercises operations
export async function cacheEmergencyExercises(
  exercises: TheraLinkDB['emergency-exercises']['value'][]
) {
  const db = await getDB();
  const tx = db.transaction('emergency-exercises', 'readwrite');
  const store = tx.objectStore('emergency-exercises');
  
  for (const exercise of exercises) {
    await store.put({ ...exercise, cachedAt: Date.now() });
  }
  
  await tx.done;
}

export async function getCachedEmergencyExercise(
  type: 'breathing' | 'grounding' | 'body-scan'
): Promise<TheraLinkDB['emergency-exercises']['value'] | undefined> {
  const db = await getDB();
  return db.get('emergency-exercises', type);
}

// Check-in operations (for offline sync)
export async function savePendingCheckIn(checkIn: Omit<TheraLinkDB['pending-checkins']['value'], 'synced'>) {
  const db = await getDB();
  await db.put('pending-checkins', { ...checkIn, synced: false });
}

export async function getPendingCheckIns(): Promise<TheraLinkDB['pending-checkins']['value'][]> {
  const db = await getDB();
  const all = await db.getAll('pending-checkins');
  return all.filter(c => !c.synced);
}

export async function markCheckInSynced(id: string) {
  const db = await getDB();
  const checkIn = await db.get('pending-checkins', id);
  if (checkIn) {
    await db.put('pending-checkins', { ...checkIn, synced: true });
  }
}

export async function deletePendingCheckIn(id: string) {
  const db = await getDB();
  await db.delete('pending-checkins', id);
}

// Cached check-ins (for offline viewing)
export async function cacheCheckIns(checkIns: TheraLinkDB['cached-checkins']['value'][]) {
  const db = await getDB();
  const tx = db.transaction('cached-checkins', 'readwrite');
  const store = tx.objectStore('cached-checkins');
  
  for (const checkIn of checkIns) {
    await store.put(checkIn);
  }
  
  await tx.done;
}

export async function getCachedCheckIns(limit: number = 7): Promise<TheraLinkDB['cached-checkins']['value'][]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('cached-checkins', 'by-date');
  return all.slice(-limit).reverse();
}

// Utility: Check if data is stale (older than 24 hours)
export function isDataStale(cachedAt: number, maxAgeHours: number = 24): boolean {
  const maxAge = maxAgeHours * 60 * 60 * 1000;
  return Date.now() - cachedAt > maxAge;
}

// Clear all cached data
export async function clearOfflineData() {
  const db = await getDB();
  await Promise.all([
    db.clear('skills'),
    db.clear('emergency-exercises'),
    db.clear('cached-checkins'),
    // Don't clear pending-checkins to avoid losing unsynced data
  ]);
}
