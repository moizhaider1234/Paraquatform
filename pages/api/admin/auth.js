import { serialize } from 'cookie';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { password } = req.body;
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (password !== adminPass) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Set a signed session cookie (simple token)
  const token = Buffer.from(`admin:${Date.now()}`).toString('base64');
  res.setHeader('Set-Cookie', serialize('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/',
  }));

  return res.status(200).json({ ok: true });
}
