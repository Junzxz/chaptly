import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from 'react-native';

function App() {
  return <Text>Welcome to Chaptly!</Text>;
}

test('shows welcome text', () => {
  const { getByText } = render(<App />);
  expect(getByText('Welcome to Chaptly!')).toBeTruthy();
});