import fetch from 'node-fetch';

/**
 * Sends a message to the local Rasa server and returns the bot's reply.
 * @param {string} message - The user's message.
 * @param {object} options - Optional context (userId, chatHistory, etc.)
 * @returns {Promise<{reply: string}>}
 */
export async function getChatbotReply(message, options = {}) {
  const sender = options.userId ? String(options.userId) : 'anonymous';
  const rasaUrl = 'http://localhost:5005/webhooks/rest/webhook';
  try {
    const response = await fetch(rasaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, message })
    });
    const data = await response.json();
    // Rasa returns an array of messages; join all text responses
    const reply = data.map(msg => msg.text).filter(Boolean).join(' ');
    return { reply: reply || 'Samahani, sijaelewa. Can you rephrase?' };
  } catch (err) {
    return { reply: 'Sorry, I could not reach the chatbot service.' };
  }
}
