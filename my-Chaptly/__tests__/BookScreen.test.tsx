import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import BookScreen from '@/app/(tabs)/Book';
import * as firestoreUtils from '@/utils/firestore';

jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({ push: jest.fn() })),
  useFocusEffect: jest.fn((fn) => fn()),
}));

jest.mock('@/utils/firestore');

describe('📚 Integration: Book Screen', () => {
  const toReadBooks = [
    {
      id: 'to1',
      title: 'To Read Book',
      authors: ['T'],
      thumbnail: 'https://example.com/1.jpg',
      description: '',
    },
  ];

  const readingBooks = [
    {
      id: 'read1',
      title: 'Reading Book',
      authors: ['R'],
      thumbnail: 'https://example.com/2.jpg',
      description: '',
    },
  ];

  const completedBooks = [
    {
      id: 'done1',
      title: 'Completed Book',
      authors: ['C'],
      thumbnail: 'https://example.com/3.jpg',
      description: '',
    },
  ];

  beforeEach(() => {
    (firestoreUtils.getToReadBooks as jest.Mock).mockResolvedValue(toReadBooks);
    (firestoreUtils.getReadBooks as jest.Mock).mockResolvedValue(readingBooks);
    (firestoreUtils.getCompletedBooks as jest.Mock).mockResolvedValue(completedBooks);
  });

  afterEach(() => jest.clearAllMocks());

  test('renders all book categories and book data', async () => {
    const { getByText, getByTestId, getAllByText } = render(<BookScreen />);

    await waitFor(() => {
      // Section headers
      expect(getByText('To Read!')).toBeTruthy();
      expect(getByText('Currently Reading')).toBeTruthy();
      expect(getByText('Completed')).toBeTruthy();

      // "Add book" buttons
      expect(getAllByText('Add book').length).toBe(3);

      // Book thumbnails by testID and visible titles
      expect(getByTestId('book-thumbnail-to1')).toBeTruthy();
      expect(getByText('To Read Book')).toBeTruthy();

      expect(getByTestId('book-thumbnail-read1')).toBeTruthy();
      expect(getByText('Reading Book')).toBeTruthy();

      expect(getByTestId('book-thumbnail-done1')).toBeTruthy();
      expect(getByText('Completed Book')).toBeTruthy();
    });
  });
});
