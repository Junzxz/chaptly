import React from "react";
import { render, waitFor } from '@testing-library/react-native';
import BookScreen from "@/app/(tabs)/Book";

import * as firestoreUtils from "@/utils/firestore"
import { useRouter } from 'expo-router';

jest.mock('expo-router', () => ({
    useRouter: jest.fn(),
    useFocusEffect: jest.fn((fn) => fn()),
}))

jest.mock("@/utils/firestore")

describe("Testing Book Screen", () => {
    const mockBooks = [
        {
            id: '1',
            title: 'Test Book',
            authors: ['Author'],
            thumbnail: 'https://example.com/image.jpg',
            description: 'Blah blah bleh'
        },
    ];

    const pushMock = jest.fn();

    beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: pushMock });

    (firestoreUtils.getToReadBooks as jest.Mock).mockResolvedValue(mockBooks);
    (firestoreUtils.getReadBooks as jest.Mock).mockResolvedValue([]); 
    (firestoreUtils.getCompletedBooks as jest.Mock).mockResolvedValue([]);
    });

    test("Book displays in to-read section", async () => {
        const {getByText, getByTestId, getAllByText} = render(<BookScreen/>)

        await waitFor(() => {
            expect(getByText('To Read!')).toBeTruthy();
            const addBookButtons = getAllByText('Add book');
            expect(addBookButtons).toHaveLength(3);
        });

        // Assert book image rendered
        const bookImage = getByTestId('book-thumbnail-1');
        expect(bookImage).toBeTruthy();
    })


})