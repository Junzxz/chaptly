export type Book = {
  id: string;
  title: string;
  authors?: string[];
  thumbnail?: string;
  description?: string;
}

export type LearningPoint = {
  content: string;
  createdAt: string;
  id: string;
  embedding: number[];
}


export type Answer = {
  keyPoint: string;
};

export type OpenAIResponse = {
  book: string;
  question: string;
  answers: Answer[];
};
