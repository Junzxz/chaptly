import {
  addLearningPoints,
  deleteLearningPoint,
  deleteReadBook,
} from '../utils/firestore'; 

import {
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  collection,
} from 'firebase/firestore';

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  deleteDoc: jest.fn(),
  doc: jest.fn(() => 'mockDocRef'),
  updateDoc: jest.fn(),
  serverTimestamp: jest.fn(() => 'timestamp'),
  collection: jest.fn(() => 'mockCollectionRef'), 
}));

jest.mock('../firebaseConfig', () => ({
  auth: { currentUser: { uid: 'testUser' } },
  db: {}, // Not directly used
}));

describe('📚 Book Utils - Learning Points & Deletion', () => {
  const mockBook = { id: 'book123', title: 'Sample Book' };
  const mockPoint = {
    id: 'point456',
    content: 'Insightful note',
    createdAt: 'mockTimestamp' as any,
  };

  afterEach(() => jest.clearAllMocks());

  test('addLearningPoints adds point and XP', async () => {
    (addDoc as jest.Mock).mockResolvedValue({ id: 'point456' });

    await addLearningPoints(mockBook, 'Read actively');

    expect(collection).toHaveBeenCalledWith(expect.anything(), 'users', 'testUser', 'learning', 'book123', 'points');
    expect(addDoc).toHaveBeenCalledWith('mockCollectionRef', {
      content: 'Read actively',
      createdAt: 'timestamp',
    });
    expect(updateDoc).toHaveBeenCalledWith({ id: 'point456' }, { id: 'point456' });
  });

  test('deleteLearningPoint deletes specified point', async () => {
    await deleteLearningPoint(mockBook, mockPoint);

    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', 'testUser', 'learning', 'book123', 'points', 'point456');
    expect(deleteDoc).toHaveBeenCalledWith('mockDocRef');
  });

  test('deleteReadBook deletes the full book', async () => {
    await deleteReadBook('book123');

    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', 'testUser', 'readBooks', 'book123');
    expect(deleteDoc).toHaveBeenCalledWith('mockDocRef');
  });
});