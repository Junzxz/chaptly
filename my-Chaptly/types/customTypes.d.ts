export type Book = {
  id: string;
  title: string;
  authors?: string[];
  thumbnail?: string;
  description?: string;
  imageUrl?: string; 
};

export type PostProps = {
  username: string;
  title: string;
  content: string;
  timeStamp: string;
}

export type UserMatch = {
  uid: string
  username: string
}

export type UserMatch = {
  uid: string
  username: string
}

export type Answer = {
  keyPoint: string;
};

export type OpenAIResponse = {
  book: string;
  question: string;
  answers: Answer[];
};

export type LearingPoint = {
  content: string;
  createdAt: string;
  id: string;
  embedding?: number[];
}

export type PostProps = {
  username: string;
  title: string;
  content: string;
  timeStamp: string;
}