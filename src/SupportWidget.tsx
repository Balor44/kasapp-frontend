import React, { useEffect, useRef, useState } from 'react';
import kasappLogo from './kasapp-logo.jpg';
import { SUPPORT_FAQS, matchFaq, needsEscalation } from './supportFaq';
import './support.css';

/**
 * 24/7 support assistant for mykasapp.com.
 *
 * Answers come from the Kasapp backend support endpoint, which is grounded
 * in a fixed knowledge base. If the backend cannot be reached, the same
 * knowledge base answers locally. Anything sensitive, or anything the
 * assistant cannot answer with confidence, escalates to a human on WhatsApp
 * with the chat summary attached. The visitor sends that message themselves.
 */

const SUPPORT_API =
  import.meta.env.VITE_SUPPORT_API_URL ||
  'https://p01--kasapp--tv7g6nwzc6cz.code.run/api/support/chat';

// Human handover goes to Balor on WhatsApp. The visitor reviews and sends
// the prefilled message themselves, nothing is sent behind their back.
const HUMAN_WHATSAPP = '2347031551438';
const SUPPORT_EMAIL = 'admin@mykasapp.com';

type Turn = { role: 'user' | 'assistant'; content: string };

const GREETING =
  'Hello, and welcome to Kasapp support. I am here around the clock. Ask me about sending KAS, bills, the pilot waitlist, or merchant mode. If you need a human, just say so and I will hand you over.';

const ESCALATION_REPLY =
  'That sounds like something the Kasapp team should look at directly. Fill in the short form below and I will prepare a WhatsApp message with our chat summary. You review it and send it yourself.';

const FALLBACK_REPLY =
  'I do not have a certain answer for that, and I would rather not guess. I can connect you with the Kasapp team on WhatsApp using the form below, or you can email admin@mykasapp.com.';

export function FaqSection({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState<string | null>(SUPPORT_FAQS[0].id);
  const faqs = compact ? SUPPORT_FAQS.slice(0, 6) : SUPPORT_FAQS;
  return (
    <div className="support-faq">
      {faqs.map((faq) => {
        const isOpen = open === faq.id;
        return (
          <div key={faq.id} className={`support-faq-item${isOpen ? ' open' : ''}`}>
            <button
              type="button"
              className="support-faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : faq.id)}
            >
              <span>{faq.question}</span>
              <span className="support-faq-mark" aria-hidden="true">
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen && <p className="support-faq-a">{faq.answer}</p>}
          </div>
        );
      })}
    </div>
  );
}

export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([{ role: 'assistant', content: GREETING }]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [showEscalation, setShowEscalation] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [issue, setIssue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, open, showEscalation]);

  const ask = async (raw: string) => {
    const message = raw.trim();
    if (!message || busy) return;
    const history = turns.slice(-6);
    setTurns((t) => [...t, { role: 'user', content: message }]);
    setDraft('');

    if (needsEscalation(message)) {
      setTurns((t) => [...t, { role: 'assistant', content: ESCALATION_REPLY }]);
      setShowEscalation(true);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(SUPPORT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
      });
      if (!res.ok) throw new Error(`support api ${res.status}`);
      const data = (await res.json()) as { reply?: string; escalate?: boolean };
      if (!data.reply) throw new Error('empty reply');
      setTurns((t) => [...t, { role: 'assistant', content: data.reply as string }]);
      if (data.escalate) setShowEscalation(true);
    } catch {
      // Backend unreachable: answer from the same knowledge base locally.
      const faq = matchFaq(message);
      if (faq) {
        setTurns((t) => [...t, { role: 'assistant', content: faq.answer }]);
      } else {
        setTurns((t) => [...t, { role: 'assistant', content: FALLBACK_REPLY }]);
        setShowEscalation(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const whatsappHandover = () => {
    const transcript = turns
      .slice(-8)
      .map((t) => `${t.role === 'user' ? 'Visitor' : 'Assistant'}: ${t.content}`)
      .join('\n');
    const text = [
      'Hello Kasapp team, I need help from the website support chat.',
      name.trim() ? `Name: ${name.trim()}` : null,
      contact.trim() ? `Contact: ${contact.trim()}` : null,
      issue.trim() ? `Issue: ${issue.trim()}` : null,
      '',
      'Chat summary:',
      transcript,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(
      `https://wa.me/${HUMAN_WHATSAPP}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener'
    );
  };

  return (
    <div className="support-widget">
      {open && (
        <div className="support-panel" role="dialog" aria-label="Kasapp support chat">
          <div className="support-head">
            <img src={kasappLogo} alt="" />
            <div>
              <strong>Kasapp support</strong>
              <span>
                <i className="support-dot" /> Online, 24/7
              </span>
            </div>
            <button
              type="button"
              className="support-close"
              aria-label="Close support chat"
              onClick={() => setOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="support-scroll" ref={scrollRef}>
            {turns.map((turn, i) => (
              <div key={i} className={`support-msg ${turn.role}`}>
                {turn.content}
              </div>
            ))}
            {busy && <div className="support-msg assistant typing">Typing…</div>}

            {showEscalation && (
              <form
                className="support-escalation"
                onSubmit={(e) => {
                  e.preventDefault();
                  whatsappHandover();
                }}
              >
                <strong>Talk to a human</strong>
                <p>
                  Add your details and we will prepare a WhatsApp message with this chat
                  summary. You review it and send it yourself.
                </p>
                <label>
                  Your name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </label>
                <label>
                  Phone or email
                  <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="How we can reach you"
                    autoComplete="email"
                  />
                </label>
                <label>
                  What do you need help with?
                  <textarea
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                    placeholder="Describe the issue. Add your receipt reference if you have one."
                    rows={3}
                    required
                  />
                </label>
                <button type="submit" className="support-wa-btn">
                  Continue on WhatsApp
                </button>
                <p className="support-alt">
                  Prefer email? Write to{' '}
                  <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
                </p>
              </form>
            )}
          </div>

          <div className="support-quick">
            {['How do I join the pilot?', 'How do bills work?', 'Talk to a human'].map((q) => (
              <button key={q} type="button" onClick={() => ask(q)} disabled={busy}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="support-input"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask Kasapp support…"
              aria-label="Ask Kasapp support"
              maxLength={1000}
            />
            <button type="submit" disabled={busy || !draft.trim()}>
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="support-bubble"
        aria-label={open ? 'Close support chat' : 'Open support chat'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="support-bubble-dot" aria-hidden="true" />
        {open ? 'Close' : 'Support 24/7'}
      </button>
    </div>
  );
}
