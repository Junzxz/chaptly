import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import JournalList from '@/app/(tabs)/Journal';
import * as firestoreUtils from '@/utils/firestore';
import * as authContext from '@/context/authContext';


jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));


jest.mock('@/utils/firestore');
jest.mock('@/context/authContext');

describe('Integration: Journal Screen', () => {
  beforeEach(() => {
    (authContext.useAuth as jest.Mock).mockReturnValue({
      user: { uid: 'test-user' },
    });

    (firestoreUtils.getJournalEntries as jest.Mock).mockResolvedValue([
      {
        id: '1',
        date: '2025-07-25',
        content: 'Today was a productive day.',
        title: 'Productive Day',
      },
    ]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders journal entries and navigation elements', async () => {
    const { getByText } = render(
      <NavigationContainer>
        <JournalList />
      </NavigationContainer>
    );

    await waitFor(() => {
      expect(getByText('Journal 📖')).toBeTruthy();
      expect(getByText('Track your thoughts, moods, and growth over time.')).toBeTruthy();
      expect(getByText('Productive Day')).toBeTruthy();
      expect(getByText('2025-07-25')).toBeTruthy();
      expect(getByText('＋')).toBeTruthy(); // Add button
    });
  });
});