import axios from 'axios';

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_API_KEY || '';

// Google books api to query for the books users input
export const searchBooks = async (query: string) => {
  const res = await axios.get(
    `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=10&orderBy=relevance&key=${API_KEY}`
  );
  return res.data.items.map((item: any) => ({
    id: item.id,
    title: item.volumeInfo.title,
    authors: item.volumeInfo.authors,
    thumbnail: item.volumeInfo.imageLinks?.thumbnail,
    description: item.volumeInfo.description,
  }));
};

export const searchSingleBook = async (id: string) => {
  const res = await axios.get(
    `https://www.googleapis.com/books/v1/volumes/${id}?key=${API_KEY}`
  );
  const item = res.data;
  return {
    id: item.id,
    title: item.volumeInfo.title,
    authors: item.volumeInfo.authors,
    thumbnail: item.volumeInfo.imageLinks?.thumbnail,
    description: item.volumeInfo.description,
  };
};