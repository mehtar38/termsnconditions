const OpenAI = require("openai");
require("dotenv").config();

// Use Gemini (through its OpenAI-compatible endpoint) when GEMINI_API_KEY is set,
// otherwise use OpenAI.
const useGemini = Boolean(process.env.GEMINI_API_KEY);
const apiKey = useGemini ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("No API key found. Set GEMINI_API_KEY or OPENAI_API_KEY in backend/.env");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: apiKey,
  ...(useGemini && { baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/" }),
});

const CHAT_MODEL = process.env.CHAT_MODEL || (useGemini ? "gemini-flash-latest" : "gpt-4.1-mini");
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || (useGemini ? "gemini-embedding-001" : "text-embedding-3-small");

console.log(`AI provider: ${useGemini ? "Gemini" : "OpenAI"} (chat: ${CHAT_MODEL}, embeddings: ${EMBEDDING_MODEL})`);

/**
 * Generate embeddings for text using OpenAI
 * @param {string} text - Text to generate embeddings for
 * @returns {Promise<number[]>} Embedding vector
 */
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    });
    
    return response.data[0].embedding;
  } catch (error) {
    console.error("Error generating embedding:", error);
    throw error;
  }
}

/**
 * Generate embeddings for multiple texts
 * @param {string[]} texts - Array of texts to generate embeddings for
 * @returns {Promise<number[][]>} Array of embedding vectors
 */
async function generateEmbeddings(texts) {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: texts,
    });
    
    return response.data.map(item => item.embedding);
  } catch (error) {
    console.error("Error generating embeddings:", error);
    throw error;
  }
}

/**
 * Generate chat completion using OpenAI
 * @param {Array} messages - Array of message objects with role and content
 * @param {string} model - Model to use (default: CHAT_MODEL)
 * @returns {Promise<string>} Generated response text
 */
async function generateChatCompletion(messages, model = CHAT_MODEL) {
  try {
    const response = await openai.chat.completions.create({
      model: model,
      messages: messages,
      temperature: 0.7,
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error("Error generating chat completion:", error);
    throw error;
  }
}

module.exports = {
  generateEmbedding,
  generateEmbeddings,
  generateChatCompletion,
};




