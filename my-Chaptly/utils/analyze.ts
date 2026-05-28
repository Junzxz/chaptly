export const handleAnalyzeReflection = async (reflectionText: string) => {
  const response = await fetch(
    'https://us-central1-orbital25.cloudfunctions.net/analyzeReflection',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reflectionText }),
    }
  );

  const data = await response.json();
  return JSON.parse(data.result); // result is a JSON string like '[{title, author}]'
};
