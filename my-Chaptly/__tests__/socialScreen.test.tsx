import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import Index from '@/app/(tabs)/Social'; // ✅ adjust if necessary
import * as firestore from '@/utils/firestore';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useFocusEffect: (cb: any) => cb(),
}));


// ✅ Mock Post component (only display username + title)
jest.mock('@/components/postComponent', () => {
  const { Text } = require('react-native');
  return function MockPost({ username, title }: any) {
    return <Text>{`${username}: ${title}`}</Text>;
  };
});

// ✅ Mock Firestore functions
jest.mock('@/utils/firestore', () => ({
  getAllFriendNames: jest.fn(),
  getFriendPostContent: jest.fn(),
}));

describe('Social screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (firestore.getAllFriendNames as jest.Mock).mockResolvedValue(['Alice', 'Bob']);
    (firestore.getFriendPostContent as jest.Mock).mockResolvedValue([
      { username: 'Alice', title: 'Hello', content: 'World', timeStamp: 'Now' },
    ]);
  });

  it('renders friends and posts correctly', async () => {
    const { getByText } = render(<Index />);

    // Wait for friends and posts to appear
    await waitFor(() => {
      expect(getByText('Alice')).toBeTruthy();
      expect(getByText('Bob')).toBeTruthy();
      expect(getByText('Alice: Hello')).toBeTruthy(); // from mocked Post
    });
  });
});
