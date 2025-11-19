import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end('Method Not Allowed');
  }

  const { password } = req.body;
  const premiumPassword = process.env.PREMIUM_PASSWORD;

  if (!premiumPassword) {
    return res.status(500).json({ error: 'Server is not configured for premium login.' });
  }

  if (password === premiumPassword) {
    res.status(200).json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid password.' });
  }
}
