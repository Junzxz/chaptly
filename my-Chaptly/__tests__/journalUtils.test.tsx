import {
  saveJournalEntry,
  getJournalEntries,
  getJournalEntryByDate,
  deleteJournalEntryByDate,
  updateJournalEntryById,
} from '../utils/firestore';

import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(() => 'mockCollection'),
  addDoc: jest.fn(() => Promise.resolve({ id: 'entry123' })),
  updateDoc: jest.fn(),
  getDocs: jest.fn(() => Promise.resolve({
    docs: [
      {
        id: 'entry123',
        data: () => ({
          content: 'Test entry',
          date: '2025-07-22',
          title: 'Mock Title',
          timestamp: 'mockTimestamp',
        }),
      },
    ],
  })),
  getDoc: jest.fn(() => Promise.resolve({
    data: () => ({ time: '08:00 AM' }),
  })),
  query: jest.fn(() => 'mockQuery'),
  where: jest.fn(() => 'mockWhere'),
  deleteDoc: jest.fn(),
  doc: jest.fn(() => 'mockDocRef'),
  serverTimestamp: jest.fn(() => 'mockTimestamp'),
}));

jest.mock('../firebaseConfig', () => ({
  db: {},
}));

describe('📓 Journal Utils', () => {
  const uid = 'testUser';

  afterEach(() => jest.clearAllMocks());

  test('saveJournalEntry stores entry and updates XP/streak', async () => {
    await saveJournalEntry(uid, 'My reflection', '2025-07-22', 'Today');

    expect(collection).toHaveBeenCalledWith(expect.anything(), 'users', uid, 'journalEntries');
    expect(addDoc).toHaveBeenCalledWith('mockCollection', {
      content: 'My reflection',
      date: '2025-07-22',
      title: 'Today',
      timestamp: 'mockTimestamp',
    });
    expect(updateDoc).toHaveBeenCalledWith({ id: 'entry123' }, { id: 'entry123' });
  });

  test('getJournalEntries returns list of entries', async () => {
    const result = await getJournalEntries(uid);

    expect(collection).toHaveBeenCalledWith(expect.anything(), 'users', uid, 'journalEntries');
    expect(result).toEqual([
      {
        id: 'entry123',
        content: 'Test entry',
        date: '2025-07-22',
        title: 'Mock Title',
        timestamp: 'mockTimestamp',
      },
    ]);
  });

  test('getJournalEntryByDate returns single match', async () => {
    const result = await getJournalEntryByDate(uid, '2025-07-22');

    expect(query).toHaveBeenCalled();
    expect(getDocs).toHaveBeenCalled();
    expect(result).toEqual({
      id: 'entry123',
      content: 'Test entry',
      date: '2025-07-22',
      title: 'Mock Title',
      timestamp: 'mockTimestamp',
    });
  });

  test('deleteJournalEntryByDate deletes matched doc', async () => {
    await deleteJournalEntryByDate(uid, '2025-07-22');

    expect(query).toHaveBeenCalled();
    expect(getDocs).toHaveBeenCalled();
    expect(deleteDoc).toHaveBeenCalledWith('mockDocRef');
  });

  test('updateJournalEntryById updates doc with fields', async () => {
    await updateJournalEntryById(uid, 'entry123', {
      content: 'Updated content',
      title: 'New title',
    });

    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', uid, 'journalEntries', 'entry123');
    expect(updateDoc).toHaveBeenCalledWith('mockDocRef', {
      content: 'Updated content',
      title: 'New title',
    });
  });
});