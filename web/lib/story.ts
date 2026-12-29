/** The longer write-up on a product page: a headline, then titled paragraphs. */
export type Story = { headline: string; parts: [title: string, text: string][] };

/** What customers see above each part. The sheet keeps plainer column names. */
export const storyTitles: Record<string, string> = {
  "Who it is for": "The one who will love it",
  "How it feels": "The feeling",
  "What makes it special": "What sets it apart",
  "Signs of fine work": "The marks of fine work",
  "How it is made": "The art of making it",
  "Types to know": "A connoisseur’s guide",
  "The story behind it": "The story it carries",
  "When and where": "Moments to choose it for",
  "Colours that go with it": "Colours to pair with it",
};
