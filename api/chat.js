// api/chat.js
// Vercel serverless function: proxies requests from client to Flowise.
// Expects a POST with JSON { message: "...", sessionId?: "..." }

const fetch = require('node-fetch');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { message, sessionId } = req.body || {};
    if (!message) {
      res.status(400).json({ error: 'Missing message' });
      return;
    }

    const FLOWISE_API_URL = process.env.FLOWISE_API_URL; // e.g. https://flowise.example.com/v1/chat
    const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY; // optional if Flowise uses an API key

    if (!FLOWISE_API_URL) {
      res.status(500).json({ error: 'FLOWISE_API_URL not configured on server' });
      return;
    }

    // Build payload for Flowise — adjust to match your Flowise endpoint schema
    const payload = {
      // Example generic payload; update fields to match your Flowise flow
      input: message,
      session_id: sessionId || `sess_${Date.now()}`,
    };

    const headers = {
      'Content-Type': 'application/json',
    };
    if (FLOWISE_API_KEY) {
      headers['Authorization'] = `Bearer ${FLOWISE_API_KEY}`;
    }

    const flowiseResp = await fetch(FLOWISE_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      // timeout handling could be added
    });

    if (!flowiseResp.ok) {
      const text = await flowiseResp.text();
      res.status(500).json({ error: 'Flowise error', detail: text });
      return;
    }

    const json = await flowiseResp.json();
    // You might need to adapt this depending on how Flowise returns chat results:
    // For example: { reply: "...", sources: [...] }
    res.status(200).json({ result: json });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: 'Internal server error', detail: String(err) });
  }
};
