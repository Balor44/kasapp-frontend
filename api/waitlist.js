// Waitlist submissions are emailed to the Kasapp inbox via FormSubmit (free).
// No database is wired to the frontend, so no position/count is claimed.
const INBOX = process.env.WAITLIST_INBOX || 'kasapp.tech@gmail.com';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { name = '', phone = '', email = '' } = req.body || {};
  const cleanPhone = String(phone).replace(/[^\d+]/g, '');
  if (!String(name).trim() || cleanPhone.replace(/\D/g, '').length < 7) {
    return res.status(400).json({ error: 'Please add your name and a valid WhatsApp number.' });
  }
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Referer: 'https://www.mykasapp.com/', Origin: 'https://www.mykasapp.com', 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' },
      body: JSON.stringify({
        _subject: 'Kasapp pilot waitlist signup',
        _template: 'table',
        _url: 'https://www.mykasapp.com/',
        name: String(name).trim(),
        phone: cleanPhone,
        email: String(email).trim(),
        source: 'mykasapp.com waitlist',
        submitted_at: new Date().toISOString(),
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || data.success === 'false' || data.success === false) {
      return res.status(502).json({ error: 'Could not save your spot. Please try again.' });
    }
    return res.status(201).json({ message: 'You are on the waitlist!' });
  } catch {
    return res.status(502).json({ error: 'Could not save your spot. Please try again.' });
  }
}
