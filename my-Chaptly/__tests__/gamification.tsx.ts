import { incrementXP, updateStreak } from '../utils/firestore';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { format } from 'date-fns';

jest.mock('../firebaseConfig', () => ({
  db: {}, 
}));

jest.mock('firebase/firestore', () => ({
  doc: jest.fn(() => 'mockDocRef'),
  getDoc: jest.fn(),
  updateDoc: jest.fn(),
}));

const today = format(new Date(), 'yyyy-MM-dd');
const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');

describe('Gamification Utils', () => {
  const uid = 'testUser';

  afterEach(() => jest.clearAllMocks());

  test('incrementXP adds XP and handles level up', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      exists: () => true,
      data: () => ({ xp: 90, level: 1 }),
    });

    await incrementXP(uid, 20);

    expect(updateDoc).toHaveBeenCalledWith('mockDocRef', {
      xp: expect.any(Number),
      level: 2,
    });
  });

  test('updateStreak continues streak and gives bonus at 7 days', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      exists: () => true,
      data: () => ({
        streak: 6,
        lastActiveDate: yesterday,
      }),
    });

    await updateStreak(uid);

    expect(updateDoc).toHaveBeenCalledWith('mockDocRef', {
      streak: 7,
      lastActiveDate: today,
    });
  });

  test('updateStreak resets if streak is broken', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      exists: () => true,
      data: () => ({
        streak: 4,
        lastActiveDate: '2020-01-01',
      }),
    });

    await updateStreak(uid);

    expect(updateDoc).toHaveBeenCalledWith('mockDocRef', {
      streak: 1,
      lastActiveDate: today,
    });
  });

  test('updateStreak skips if already updated today', async () => {
    (getDoc as jest.Mock).mockResolvedValue({
      exists: () => true,
      data: () => ({
        streak: 5,
        lastActiveDate: today,
      }),
    });

    await updateStreak(uid);

    expect(updateDoc).not.toHaveBeenCalled();
  });
});