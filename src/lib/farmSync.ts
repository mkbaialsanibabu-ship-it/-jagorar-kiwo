import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type { AnimalId, EggLogEntry, FarmBatch, FarmEntry, FarmEntryType } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

const VALID_ANIMALS: ReadonlySet<string> = new Set([
  'kaji',
  'shanu',
  'akuya',
  'tumaki',
  'zomo',
  'kifi',
  'agwagwa',
  'rakumi',
]);

const VALID_ENTRY_TYPES: ReadonlySet<string> = new Set(['expense', 'income', 'mortality']);
const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  return ID_RE.test(cleaned) ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeDate(raw: string): string {
  return DATE_RE.test(raw) ? raw : new Date().toISOString().slice(0, 10);
}

function sanitizeAnimal(raw: string): AnimalId {
  return (VALID_ANIMALS.has(raw) ? raw : 'kaji') as AnimalId;
}

function sanitizeEntryType(raw: string): FarmEntryType {
  return (VALID_ENTRY_TYPES.has(raw) ? raw : 'expense') as FarmEntryType;
}

function sanitizeInt(raw: number, max = 10_000_000): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(max, Math.round(raw)));
}

function sanitizeAmount(raw: number, max = 1_000_000_000): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(max, raw));
}

export interface CloudFarmData {
  batches: FarmBatch[];
  entries: FarmEntry[];
  eggLogs: EggLogEntry[];
}

export async function loadUserFarmData(uid: string): Promise<CloudFarmData> {
  const safeUid = sanitizeId(uid, 'user');

  let batchesSnap;
  let entriesSnap;
  let eggSnap;

  try {
    [batchesSnap, entriesSnap, eggSnap] = await Promise.all([
      getDocs(query(collection(db, 'users', safeUid, 'batches'), limit(100))),
      getDocs(query(collection(db, 'users', safeUid, 'entries'), limit(100))),
      getDocs(query(collection(db, 'users', safeUid, 'eggLogs'), limit(100))),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${safeUid}`);
  }

  const batches: FarmBatch[] = batchesSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: typeof data.id === 'string' ? data.id : d.id,
      name: String(data.name || 'Batch').slice(0, 120),
      animalId: sanitizeAnimal(String(data.animalId || 'kaji')),
      initialCount: sanitizeInt(Number(data.initialCount || 0)),
      startDate: sanitizeDate(String(data.startDate || '')),
    };
  });

  const entries: FarmEntry[] = entriesSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: typeof data.id === 'string' ? data.id : d.id,
      batchId: String(data.batchId || '').slice(0, 128),
      date: sanitizeDate(String(data.date || '')),
      type: sanitizeEntryType(String(data.type || 'expense')),
      category: String(data.category || 'Other').slice(0, 80),
      amount: sanitizeAmount(Number(data.amount || 0)),
      note: String(data.note || '').slice(0, 300),
    };
  });

  const eggLogs: EggLogEntry[] = eggSnap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      date: sanitizeDate(String(data.date || d.id)),
      hensAlive: sanitizeInt(Number(data.hensAlive || 0)),
      eggsCollected: sanitizeInt(Number(data.eggsCollected || 0)),
    };
  });

  // Sort newest first by date for consistent display
  entries.sort((a, b) => b.date.localeCompare(a.date));
  eggLogs.sort((a, b) => b.date.localeCompare(a.date));

  return { batches, entries, eggLogs };
}

export async function saveBatch(uid: string, batch: FarmBatch): Promise<void> {
  const batchId = sanitizeId(batch.id, 'batch');
  const path = `users/${uid}/batches/${batchId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'batches', batchId), {
      id: batchId,
      ownerId: uid,
      name: batch.name.trim().slice(0, 120) || 'Batch',
      animalId: sanitizeAnimal(batch.animalId),
      initialCount: sanitizeInt(batch.initialCount),
      startDate: sanitizeDate(batch.startDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeBatchAndEntries(
  uid: string,
  batchId: string,
  entryIds: string[]
): Promise<void> {
  const safeBatchId = sanitizeId(batchId, 'batch');
  const path = `users/${uid}/batches/${safeBatchId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', uid, 'batches', safeBatchId));
    for (const rawEntryId of entryIds.slice(0, 450)) {
      const safeEntryId = sanitizeId(rawEntryId, 'entry');
      batch.delete(doc(db, 'users', uid, 'entries', safeEntryId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEntry(uid: string, entry: FarmEntry): Promise<void> {
  const entryId = sanitizeId(entry.id, 'entry');
  const batchId = sanitizeId(entry.batchId, 'batch');
  const path = `users/${uid}/entries/${entryId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'entries', entryId), {
      id: entryId,
      ownerId: uid,
      batchId,
      date: sanitizeDate(entry.date),
      type: sanitizeEntryType(entry.type),
      category: entry.category.trim().slice(0, 80) || 'General',
      amount: sanitizeAmount(entry.amount),
      note: entry.note.trim().slice(0, 300),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeEntry(uid: string, entryId: string): Promise<void> {
  const safeEntryId = sanitizeId(entryId, 'entry');
  const path = `users/${uid}/entries/${safeEntryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'entries', safeEntryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEggLog(uid: string, entry: EggLogEntry): Promise<void> {
  const dateKey = sanitizeDate(entry.date);
  const path = `users/${uid}/eggLogs/${dateKey}`;
  try {
    await setDoc(doc(db, 'users', uid, 'eggLogs', dateKey), {
      ownerId: uid,
      date: dateKey,
      hensAlive: sanitizeInt(entry.hensAlive),
      eggsCollected: sanitizeInt(entry.eggsCollected),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * One-time migration: uploads up to 10 local items per collection only if the user's cloud
 * farm collections are completely empty.
 */
export async function migrateLocalFarmDataIfEmpty(
  uid: string,
  cloud: CloudFarmData,
  localBatches: FarmBatch[],
  localEntries: FarmEntry[],
  localEggLogs: EggLogEntry[]
): Promise<CloudFarmData> {
  const isEmpty =
    cloud.batches.length === 0 && cloud.entries.length === 0 && cloud.eggLogs.length === 0;
  if (!isEmpty) {
    return cloud;
  }

  const batchesToSeed = localBatches.slice(0, 10);
  const entriesToSeed = localEntries.slice(0, 10);
  const eggLogsToSeed = localEggLogs.slice(0, 10);

  if (batchesToSeed.length === 0 && entriesToSeed.length === 0 && eggLogsToSeed.length === 0) {
    return cloud;
  }

  try {
    const batch = writeBatch(db);
    for (const item of batchesToSeed) {
      const id = sanitizeId(item.id, 'batch');
      batch.set(doc(db, 'users', uid, 'batches', id), {
        id,
        ownerId: uid,
        name: item.name.trim().slice(0, 120) || 'Batch',
        animalId: sanitizeAnimal(item.animalId),
        initialCount: sanitizeInt(item.initialCount),
        startDate: sanitizeDate(item.startDate),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of entriesToSeed) {
      const id = sanitizeId(item.id, 'entry');
      batch.set(doc(db, 'users', uid, 'entries', id), {
        id,
        ownerId: uid,
        batchId: sanitizeId(item.batchId, 'batch'),
        date: sanitizeDate(item.date),
        type: sanitizeEntryType(item.type),
        category: item.category.trim().slice(0, 80) || 'General',
        amount: sanitizeAmount(item.amount),
        note: item.note.trim().slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of eggLogsToSeed) {
      const dateKey = sanitizeDate(item.date);
      batch.set(doc(db, 'users', uid, 'eggLogs', dateKey), {
        ownerId: uid,
        date: dateKey,
        hensAlive: sanitizeInt(item.hensAlive),
        eggsCollected: sanitizeInt(item.eggsCollected),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  return {
    batches: batchesToSeed,
    entries: entriesToSeed,
    eggLogs: eggLogsToSeed,
  };
}
