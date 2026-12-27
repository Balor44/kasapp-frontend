// Waitlist submissions stored as private JSON blobs in Vercel Blob
// (store: kasapp-waitlist). Replaced FormSubmit 2026-12-27 after its
// activation page returned HTTP 500 and submissions silently failed.
// POST: save one signup. GET: verified signup count only (no PII).
import { put, list } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      let count = 0;
      let cursor;
      do {
        const page = await list({ prefix: 'waitlist/', cursor, limit: 1000 });
        count += page.blobs.length;
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor);
      return res.status(200).json({ count });
    } catch {
      return res.status(502).json({ error: 'Count unavailable.' });
    }
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name = '', phone = '', email = '' } = req.body || {};
  const cleanName = String(name).trim().slice(0, 120);
  const cleanPhone = String(phone).replace(/[^\d+]/g, '').slice(0, 20);
  const cleanEmail = String(email).trim().slice(0, 160);
  if (!cleanName || cleanPhone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ error: 'Please add your name and a valid WhatsApp number.' });
  }

  const submittedAt = new Date().toISOString();
  const key = `waitlist/${submittedAt.replace(/[:.]/g, '-')}-${cleanPhone.replace(/\D/g, '')}.json`;
  try {
    await put(key, JSON.stringify({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      source: 'mykasapp.com waitlist',
      submitted_at: submittedAt,
    }), { access: 'private', contentType: 'application/json', addRandomSuffix: true });
    return res.status(201).json({ message: 'You are on the waitlist!' });
  } catch {
    return res.status(502).json({ error: 'Could not save your spot. Please try again.' });
  }
}
