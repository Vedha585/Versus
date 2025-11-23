import { tool } from 'ai';
import { z } from 'zod';

// Define the search tool
export const searchTool = tool({
  description: 'Search the web for information about a topic, product, or comparison.',
  parameters: z.object({
    query: z.string().describe('The search query to execute.'),
  }),
  execute: async ({ query }: { query: string }) => {
    // In a real app, you would use a search API like Tavily, Bing, or Google.
    // For this demo, we'll check for an API key or return a mock response.

    const apiKey = process.env.TAVILY_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            api_key: apiKey,
            query,
            search_depth: 'basic',
            include_answer: true,
            max_results: 3,
          }),
        });

        const data = await response.json();
        return {
          results: data.results.map((r: any) => ({
            title: r.title,
            url: r.url,
            content: r.content,
          })),
          answer: data.answer,
        };
      } catch (error) {
        console.error('Search API error:', error);
        return { error: 'Failed to perform search.' };
      }
    }

    // Mock response if no key provided
    console.log(`[Mock Search] Query: ${query}`);
    return {
      results: [
        {
          title: `Review of ${query}`,
          url: 'https://example.com/review',
          content: `This is a simulated search result for ${query}. It is generally considered a good option with some pros and cons.`,
        },
        {
          title: `${query} vs Competitor`,
          url: 'https://example.com/comparison',
          content: `Comparing ${query} to others shows it excels in performance but lacks in battery life (example).`,
        },
      ],
      answer: `Based on search results, ${query} is a popular choice.`,
    };
  },
} as any);
