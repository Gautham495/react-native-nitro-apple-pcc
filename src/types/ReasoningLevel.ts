/**
 * How much reasoning the model does before it answers. Deeper levels are
 * slower and spend more of the context window on reasoning text, which is not
 * part of the response.
 */
export type ReasoningLevel = 'light' | 'moderate' | 'deep';
