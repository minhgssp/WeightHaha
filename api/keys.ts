import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const { mode } = req.query;

  let apiKey: string | undefined;

  if (mode === 'guest') {
    apiKey = process.env.PUBLIC_GUEST_API_KEY;
  } else if (mode === 'premium') {
    apiKey = process.env.PREMIUM_API_KEY;
  }

  if (apiKey) {
    res.status(200).json({ apiKey });
  } else {
    // It's okay if a key isn't set, the client will handle it.
    res.status(200).json({ apiKey: null });
  }
}
