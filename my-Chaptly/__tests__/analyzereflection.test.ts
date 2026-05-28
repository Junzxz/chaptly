import { handleAnalyzeReflection } from '../utils/analyze';

global.fetch = jest.fn();

describe('🧠 handleAnalyzeReflection (Cloud Function)', () => {
  afterEach(() => jest.clearAllMocks());

  test('✅ parses book suggestions from backend response', async () => {
    const mockResult = JSON.stringify([
      { title: 'Atomic Habits', author: 'James Clear' },
      { title: 'Deep Work', author: 'Cal Newport' },
      { title: 'The Power of Now', author: 'Eckhart Tolle' },
    ]);

    (fetch as jest.Mock).mockResolvedValueOnce({
      json: () => Promise.resolve({ result: mockResult }),
    });

    const result = await handleAnalyzeReflection('I want to be more productive');

    expect(fetch).toHaveBeenCalledWith(
      'https://us-central1-orbital25.cloudfunctions.net/analyzeReflection',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reflectionText: 'I want to be more productive' }),
      })
    );

    expect(result).toEqual([
      { title: 'Atomic Habits', author: 'James Clear' },
      { title: 'Deep Work', author: 'Cal Newport' },
      { title: 'The Power of Now', author: 'Eckhart Tolle' },
    ]);
  });
});
