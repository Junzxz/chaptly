import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import BookSearchScreen from '../app/(tabs)/Book/addBook';
import { searchBooks } from '@/apis/searchBooks';
import { setDoc } from 'firebase/firestore';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ action: '1' }), 
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

jest.mock('@/apis/searchBooks');

jest.mock('firebase/firestore', () => ({
  setDoc: jest.fn(),
  doc: jest.fn(() => ({})),
}));

jest.mock('@/firebaseConfig', () => ({
  db: {},
  auth: { currentUser: { uid: 'testUser' } },
}));

test('adds a book when a search result is pressed', async () => {
  
  (searchBooks as jest.Mock).mockResolvedValue([
    { id: '1', title: 'Test Book', authors: ['Author'], thumbnail: 'https://example.com/image.jpg' },
  ]);

  const { getByPlaceholderText, getByTestId } = render(<BookSearchScreen />);

  // Search for a book
  fireEvent.changeText(getByPlaceholderText('Search for a book'), 'Test');
  fireEvent(getByPlaceholderText('Search for a book'), 'submitEditing');

  // Wait for results to appear

  const thumbnail =await waitFor(() => getByTestId('book-thumbnail-1'));

 
  fireEvent.press(thumbnail); 

  // Ensure Firestore was called to save it
  expect(setDoc).toHaveBeenCalled();
});
