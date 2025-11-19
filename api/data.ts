import { createClient } from '@vercel/kv';
import type { VercelRequest, VercelResponse } from '@vercel/node';

// The Vercel KV store should be named "weighthaha" to match the app.
const API_URL = process.env.WEIGHTHAHA_KV_REST_API_URL;
const API_TOKEN = process.env.WEIGHTHAHA_KV_REST_API_TOKEN;

// As per guideline, [app_name]_app_data
const DATA_KEY = 'weighthaha_app_data';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!API_URL || !API_TOKEN) {
    return res.status(500).json({ error: 'Server KV configuration error. Please ensure the KV store is connected and named "weighthaha".' });
  }

  const kv = createClient({ url: API_URL, token: API_TOKEN });
  
  try {
    if (req.method === 'GET') {
      const data = await kv.get(DATA_KEY);
      // Ensure we always return a valid data structure if KV store is empty for the key
      return res.status(200).json(data || { data: [], goal: null });
    }

    if (req.method === 'POST') {
      if (!req.body) {
        return res.status(400).json({ error: 'Request body is missing.' });
      }
      // The body should already be a JSON object from the client
      await kv.set(DATA_KEY, req.body);
      return res.status(200).json({ success: true });
    }
    
    // If method is not GET or POST
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end('Method Not Allowed');

  } catch (error) {
    console.error('KV Operation Error:', error);
    return res.status(500).json({ error: 'An error occurred with the database operation.' });
  }
}