import React, { useCallback, useEffect, useRef, useState } from 'react';
import kasappLogo from './kasapp-logo.jpg';
import './flagship.css';
import { FaqSection } from './SupportWidget';

const BOT_PHONE_NUMBER = import.meta.env.VITE_WHATSAPP_BOT_NUMBER || '2349033145136';
const WA_URL = `https://wa.me/${BOT_PHONE_NUMBER}`;
const TG_URL = 'https://t.me/MyKasappBot';
const API_BASE = import.meta.env.VITE_API_URL || 'https://kasapp2-production.up.railway.app/api';
const MIN_VOUCHER = 3000;
const PRESETS = [3000, 5000, 10000];

const fmt = (n: number) => n.toLocaleString('en-NG');
const clockNow = () => {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/* ---------------- chat simulation ---------------- */
type Msg =
  | { kind: 'me'; html: React.ReactNode }
  | { kind: 'bot'; html: React.ReactNode }
  | { kind: 'typing' }
  | { kind: 'balance' };

function PhoneSim() {
  const [app, setApp] = useState<'wa' | 'tg'>('wa');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typed, setTyped] = useState('');
  const [typingInField, setTypingInField] = useState(false);
  const [presence, setPresence] = useState('online');
  const [clock, setClock] = useState(clockNow());
  const [balance, setBalance] = useState(48250);
  const runRef = useRef(0);
  const autoRef = useRef(true);
  const chatRef = useRef<HTMLDivElement>(null);

  // Keep the newest message (incl. balance card) fully in view.
  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [msgs]);

  useEffect(() => {
    const t = setInterval(() => setClock(clockNow()), 30000);
    return () => clearInterval(t);
  }, []);

  const scene = useCallback(async (id: number) => {
    const alive = () => id === runRef.current;
    const wait = (ms: number) =>
      new Promise<boolean>((r) => setTimeout(() => r(alive()), ms));
    const typeText = async (text: string) => {
      setTypingInField(true);
      setTyped('');
      for (const ch of text) {
        setTyped((p) => p + ch);
        if (!(await wait(34 + Math.random() * 46))) return false;
      }
      await wait(420);
      setTyped('');
      setTypingInField(false);
      return alive();
    };
    const botSays = async (html: React.ReactNode, think = 950) => {
      setPresence('typing…');
      setMsgs((m) => [...m, { kind: 'typing' }]);
      if (!(await wait(think))) return false;
      setMsgs((m) => [...m.filter((x) => x.kind !== 'typing'), { kind: 'bot', html }]);
      setPresence('online');
      return wait(650);
    };

    setMsgs([]);
    setBalance(48250);
    setPresence('online');
    if (!(await wait(700))) return;
    if (!(await typeText('Send 2,500 KAS to John'))) return;
    setMsgs((m) => [...m, { kind: 'me', html: <>Send <span className="amt">2,500 KAS</span> to John</> }]);
    if (!(await wait(600))) return;
    if (!(await botSays(<>Sending <b>2,500 KAS</b> to <b>John</b>.<br />Enter your PIN to confirm.</>))) return;
    if (!(await typeText('••••'))) return;
    setMsgs((m) => [...m, { kind: 'me', html: '••••' }]);
    if (!(await wait(500))) return;
    if (!(await botSays(
      <>
        <b>Sent ✓</b>
        <div className="receipt">
          <div><span>To</span><b>John</b></div>
          <div><span>Amount</span><b>2,500 KAS</b></div>
          <div><span>Status</span><b className="ok">Confirmed · 2s</b></div>
        </div>
      </>,
      800,
    ))) return;
    setMsgs((m) => [...m, { kind: 'balance' }]);
    const from = 48250, to = 45750, t0 = performance.now();
    const tick = (t: number) => {
      if (!alive()) return;
      const p = Math.min(1, (t - t0) / 900);
      setBalance(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    if (!(await wait(2100))) return;
    if (!(await typeText('Buy ₦1,000 MTN airtime'))) return;
    setMsgs((m) => [...m, { kind: 'me', html: <>Buy <span className="amt">₦1,000 MTN</span> airtime</> }]);
    if (!(await wait(600))) return;
    if (!(await botSays(<><b>Airtime sent ✓</b><br />₦1,000 MTN credited to your number.</>, 850))) return;
    await wait(3400);
  }, []);

  const loop = useCallback(async () => {
    while (autoRef.current) {
      const id = ++runRef.current;
      await scene(id);
      if (!autoRef.current) return;
      setApp((a) => (a === 'wa' ? 'tg' : 'wa'));
    }
  }, [scene]);

  useEffect(() => {
    autoRef.current = true;
    loop();
    return () => { autoRef.current = false; runRef.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchApp = (next: 'wa' | 'tg') => {
    if (next === app) return;
    autoRef.current = false;
    setApp(next);
    const id = ++runRef.current;
    (async () => {
      await scene(id);
      autoRef.current = true;
      loop();
    })();
  };

  return (
    <div className="stage rv d1">
      <div className="phone-wrap">
        <div className="toggle" role="tablist" aria-label="Choose chat app">
          <button type="button" className={app === 'wa' ? 'on-wa' : ''} onClick={() => switchApp('wa')}><i />WhatsApp</button>
          <button type="button" className={app === 'tg' ? 'on-tg' : ''} onClick={() => switchApp('tg')}><i />Telegram</button>
        </div>
        <div className="phone">
          <div className={`screen ${app}`}>
            <div className="statusbar"><span>{clock}</span><span>5G&nbsp;&nbsp;▰▰▰▱</span></div>
            <div className="chat-head">
              <img src={kasappLogo} alt="" />
              <div className="who"><b>Kasapp</b><span>{presence}</span></div>
              <div className="icons">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 7l-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
              </div>
            </div>
            <div className="chat" ref={chatRef}>
              <div className="day">Today</div>
              {msgs.map((m, i) => {
                if (m.kind === 'typing')
                  return <div key={i} className="typing show"><i /><i /><i /></div>;
                if (m.kind === 'balance')
                  return (
                    <div key={i} className="balance-card show">
                      <small>Kasapp balance</small>
                      <div className="bal">{fmt(balance)} <em>KAS</em></div>
                    </div>
                  );
                return (
                  <div key={i} className={`msg ${m.kind} show`}>
                    {m.html}
                    <span className="time">{clock}{m.kind === 'me' && <> <span className="ticks">✓✓</span></>}</span>
                  </div>
                );
              })}
            </div>
            <div className="composer">
              <div className="field">
                <span>
                  <span className="typed">{typed}</span>
                  {typingInField && <span className="caret" />}
                  {!typingInField && <span>Message</span>}
                </span>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7C8B83" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
              </div>
              <button type="button" className="send" aria-label="Switch chat app" onClick={() => switchApp(app === 'wa' ? 'tg' : 'wa')}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.8-7.6c.8-.35.8-1.45 0-1.8L3.4 3.6c-.66-.29-1.39.2-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" /></svg>
              </button>
            </div>
          </div>
        </div>
        <p className="sim-caption">Live simulation · <b>{app === 'wa' ? 'WhatsApp' : 'Telegram'}</b> · same wallet, both apps</p>
      </div>
    </div>
  );
}

/* ---------------- landing ---------------- */
export default function KasappLanding() {
  const [scrolled, setScrolled] = useState(false);
  const [phone, setPhone] = useState('');
  const [wlName, setWlName] = useState('');
  const [wlEmail, setWlEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [number, setNumber] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [showBuyModal, setShowBuyModal] = useState(false);
  const [buyEmail, setBuyEmail] = useState('');
  const [buyPhone, setBuyPhone] = useState('');
  const [buyAmount, setBuyAmount] = useState<number | ''>(5000);
  const [customSelected, setCustomSelected] = useState(false);
  const [amountError, setAmountError] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { threshold: 0.14 },
    );
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [status]);

  const selectPreset = (amt: number) => {
    setCustomSelected(false);
    setBuyAmount(amt);
    setAmountError('');
  };
  const selectCustom = () => {
    setCustomSelected(true);
    if (buyAmount === '' || PRESETS.includes(buyAmount as number)) setBuyAmount('');
    setAmountError('');
    setTimeout(() => document.getElementById('custom-amount-input')?.focus(), 50);
  };
  const onCustomChange = (v: string) => {
    const val = v === '' ? '' : parseInt(v.replace(/[^\d]/g, ''), 10);
    setBuyAmount(val as number | '');
    if (val !== '' && (val as number) < MIN_VOUCHER) setAmountError(`Minimum amount is ₦${fmt(MIN_VOUCHER)}.`);
    else setAmountError('');
  };
  const amountValid = buyAmount !== '' && buyAmount >= MIN_VOUCHER;

  const handlePurchaseVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amountValid) {
      setAmountError(`Please enter a valid amount of at least ₦${fmt(MIN_VOUCHER)}.`);
      return;
    }
    setIsInitializing(true);
    try {
      const res = await fetch(`${API_BASE}/payment/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: buyEmail,
          phone: buyPhone,
          amountNaira: Number(buyAmount),
          currency: 'NGN',
          redirect_url: window.location.origin + '/#/success',
        }),
      });
      const data = await res.json();
      if (res.ok && data.payment_url) {
        if (data.reveal_token) sessionStorage.setItem('kasapp_reveal_token', data.reveal_token);
        window.location.href = data.payment_url;
      } else {
        alert(data.error || 'Failed to initialize checkout.');
      }
    } catch {
      alert('Network error initializing payment gateway.');
    } finally {
      setIsInitializing(false);
    }
  };

  const joinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !wlName.trim()) return;
    setStatus('loading');
    try {
      const res = await fetch('https://formsubmit.co/ajax/kasapp.tech@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: wlName, phone, email: wlEmail, _subject: 'Kasapp pilot waitlist signup', _template: 'table', source: 'mykasapp.com waitlist' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== 'false' && data.success !== false) { setStatus('success'); }
      else { setStatus('error'); }
    } catch {
      setStatus('error');
    }
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // HashRouter owns location.hash, so plain href="#features" becomes an
  // unmatched route (blank page). Scroll programmatically instead.
  const scrollToId = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const scrollTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const brand = (
    <a className="brand" href="#/" onClick={scrollTop} aria-label="Kasapp home">
      <img src={kasappLogo} alt="Kasapp logo" />
      <span className="name">Kasapp</span>
    </a>
  );

  if (status === 'success') {
    return (
      <div className="flagship success-wrap">
        <header className="scrolled"><div className="wrap hbar">{brand}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setStatus('idle'); setPhone(''); setWlName(''); setWlEmail(''); }}>← Back to Home</button>
        </div></header>
        <main className="success-main">
          <div className="success-card">
            <p className="kicker" style={{ justifyContent: 'center' }}>You’re on the list</p>
            <h1>Welcome to <span className="serif" style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: 400, color: 'var(--deep)' }}>Kasapp</span></h1>
            <p style={{ color: 'var(--ink2)', lineHeight: 1.65, margin: '18px 0' }}>
              We’ve registered <strong>{phone}</strong> for early access testing.
            </p>
            <p style={{ color: 'var(--ink3)', fontSize: 14, margin: '10px 0 28px' }}>
              The pilot opens to 300 people first. You will receive a direct WhatsApp message when your access goes live.
            </p>
            <button type="button" className="btn btn-ink" onClick={copyInviteLink} style={{ width: '100%', justifyContent: 'center' }}>
              {copied ? 'Link Copied!' : 'Copy Invite Link'}
            </button>
          </div>
        </main>
      </div>
    );
  }

  const stripItems = ['MTN', 'Airtel', 'Glo', '9mobile', 'Electricity', 'Cable TV', 'Send to a phone number', 'Send to a .kas domain', 'Fast Kaspa settlement'];

  return (
    <div className="flagship">
      <header id="header" className={scrolled ? 'scrolled' : ''}>
        <div className="wrap hbar">
          {brand}
          <nav className="main">
            <a href="#features" onClick={scrollToId('features')}>Features</a><a href="#how" onClick={scrollToId('how')}>How it works</a><a href="#security" onClick={scrollToId('security')}>Security</a><a href="#voucher" onClick={scrollToId('voucher')}>Voucher</a><a href="#faq" onClick={scrollToId('faq')}>FAQ</a><a href="#waitlist" onClick={scrollToId('waitlist')}>Waitlist</a>
          </nav>
          <div className="hcta">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowBuyModal(true)}>Buy voucher</button>
            <a className="btn btn-ink btn-sm" href={WA_URL} target="_blank" rel="noopener"><span className="dot" style={{ background: '#2BD46B' }} />Start chatting</a>
          </div>
        </div>
      </header>

      <div className="hero">
        <div className="lanes" aria-hidden="true">
          <div className="lane" style={{ top: '21%' }}><span className="packet" style={{ animationDuration: '17s' }}><i>↗</i>Send KAS</span></div>
          <div className="lane" style={{ top: '47%' }}><span className="packet" style={{ animationDuration: '23s', animationDelay: '-9s' }}><i>◉</i>Airtime</span></div>
          <div className="lane" style={{ top: '73%' }}><span className="packet" style={{ animationDuration: '20s', animationDelay: '-15s' }}><i>▦</i>Pay bills</span></div>
        </div>
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow"><span className="pulse" />Instant payments · WhatsApp &amp; Telegram</span>
            <h1>
              <span className="word"><span style={{ animationDelay: '.05s' }}>Your</span></span>{' '}
              <span className="word"><span style={{ animationDelay: '.13s' }}>money,</span></span><br />
              <span className="word"><span style={{ animationDelay: '.21s' }}>where</span></span>{' '}
              <span className="word"><span style={{ animationDelay: '.29s' }}>you</span></span>{' '}
              <span className="word"><span style={{ animationDelay: '.37s' }}>already</span></span><br />
              <span className="word"><span className="serif" style={{ animationDelay: '.47s' }}>chat.</span></span>
            </h1>
            <p className="lede rv d1">Send funds. Buy airtime. Pay bills. <strong>All directly from WhatsApp and Telegram.</strong> No new app to download. No new password to remember.</p>
            <div className="hero-ctas rv d2">
              <a className="btn btn-wa" href={WA_URL} target="_blank" rel="noopener"><span className="dot" />Start on WhatsApp</a>
              <a className="btn btn-tg" href={TG_URL} target="_blank" rel="noopener"><span className="dot" />Start on Telegram</a>
            </div>
            <div className="hero-meta rv d3">
              <span><b>01</b>&nbsp; No download</span>
              <span><b>02</b>&nbsp; PIN protected</span>
              <span><b>03</b>&nbsp; Fast Kaspa settlement</span>
            </div>
            <form className="waitlist rv d3" onSubmit={joinWaitlist}>
              <label htmlFor="wl-name">Pilot waitlist · 300 spots</label>
              <div className="wl-row wl-stack">
                <input id="wl-name" type="text" required placeholder="Your name" autoComplete="name" value={wlName} onChange={(e) => setWlName(e.target.value)} />
                <input id="wl-phone" type="tel" required placeholder="WhatsApp number" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <button className="btn btn-ink" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Joining…' : 'Join waitlist'}</button>
              </div>
              <p className="wl-note">
                {status === 'error'
                  ? 'Something went wrong. Please try again.'
                  : 'The pilot opens to 300 people first. We’ll message you on WhatsApp when your access goes live.'}
              </p>
            </form>
          </div>
          <PhoneSim />
        </div>
        <div className="strip" aria-hidden="true">
          <div className="strip-track">
            {[...stripItems, ...stripItems].map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>
      </div>

      <section id="features">
        <div className="wrap">
          <div className="sec-head">
            <div className="rv"><p className="kicker">One chat · Real utility</p>
              <h2>Everything you need,<br />without leaving <span className="serif">the chat.</span></h2></div>
            <p className="rv d1">Four money jobs, one conversation. Say what you need in plain words. Kasapp confirms with your PIN and settles in seconds.</p>
          </div>
          <div className="rows">
            {[
              ['/ 01', 'Send funds', 'Send KAS to a Kaspa address, a .kas domain, or a phone number. Send to anyone, anywhere, whether they have Kasapp yet or not.', WA_URL],
              ['/ 02', 'Buy airtime & data', 'MTN, Airtel, Glo, 9mobile. Top up yourself or someone else, instantly, right inside the conversation.', WA_URL],
              ['/ 03', 'Pay bills', 'Electricity, cable TV and other services. Instant payment, zero stress, receipt in the same thread.', WA_URL],
              ['/ 04', 'Fiat ↔ digital balance', 'Move between naira and your digital balance using familiar Nigerian payment rails and funding vouchers.', '#voucher'],
            ].map(([idx, title, body, href]) => (
              <a key={idx} className="row rv" href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : { onClick: scrollToId(href.slice(1)) })}>
                <span className="idx">{idx}</span><h3>{title}</h3><p>{body}</p><span className="go">→</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="how" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="rv"><p className="kicker">How it works</p>
              <h2>Digital payments,<br />without the <span className="serif">learning curve.</span></h2></div>
            <p className="rv d1">If you can send a message, you already know how to use Kasapp. That is the entire onboarding.</p>
          </div>
          <div className="beats">
            <div className="beat rv"><div className="n">one.</div><h3>Open WhatsApp or Telegram</h3><p>No new app download. No complexity. Kasapp lives where your conversations already are.</p><span className="say">“Hi Kasapp”</span></div>
            <div className="beat rv d1"><div className="n">two.</div><h3>Tell Kasapp what you need</h3><p>Send funds, buy airtime, pay a bill. Use your own words, the way you would text a person.</p><span className="say">“Send 2,500 KAS to John”</span></div>
            <div className="beat rv d2"><div className="n">three.</div><h3>Confirm with your PIN</h3><p>Kasapp shows the details, you approve, it settles. Receipt lands in the same thread.</p><span className="say">✓ Sent · 2 seconds</span></div>
          </div>
        </div>
      </section>

      <div className="wrap statement rv">
        <p><span className="dim">You don’t need to know how it works.</span><br />That’s <span className="serif">the point.</span></p>
      </div>

      <div className="security" id="security">
        <div className="wrap">
          <p className="kicker rv">Your money · Your control</p>
          <h2 className="rv">Built for <span className="serif">security,</span><br />quiet about it.</h2>
          <p className="sub rv d1">Encryption and PIN protection keep your funds secure and under your control on every transfer, every bill and every top up.</p>
          <div className="sec-grid rv d2">
            <div className="sec-cell">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              <h3>Encrypted</h3><p>Your transactions are encrypted in transit, and your wallet keys are encrypted at rest.</p>
            </div>
            <div className="sec-cell">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" /></svg>
              <h3>Secure backup</h3><p>Back up your account with your secret phrase and restore it anywhere, securely.</p>
            </div>
            <div className="sec-cell">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>
              <h3>Protected actions</h3><p>PIN verification whenever money leaves your account, with lockout after repeated wrong attempts.</p>
            </div>
          </div>
        </div>
      </div>

      <section id="voucher">
        <div className="wrap voucher">
          <div className="rv">
            <p className="kicker">Funding vouchers</p>
            <h2>Top up with naira.<br />Spend in <span className="serif">seconds.</span></h2>
            <p>Buy a funding voucher by card or bank transfer, redeem the code inside WhatsApp or Telegram, and your balance is ready for sends, airtime, data and bills.</p>
            <div className="amounts" role="group" aria-label="Voucher amount">
              {PRESETS.map((amt) => (
                <button key={amt} type="button" className={!customSelected && buyAmount === amt ? 'sel' : ''} onClick={() => selectPreset(amt)}>
                  ₦{fmt(amt)}
                </button>
              ))}
              <button type="button" className={customSelected ? 'custom-sel' : ''} onClick={selectCustom}>Custom amount</button>
            </div>
            {customSelected && (
              <div className="custom-amount">
                <label htmlFor="custom-amount-input">Your amount (minimum ₦{fmt(MIN_VOUCHER)})</label>
                <div className={`custom-row${amountError ? ' err' : ''}`}>
                  <span className="naira">₦</span>
                  <input
                    id="custom-amount-input"
                    type="number"
                    inputMode="numeric"
                    min={MIN_VOUCHER}
                    step={100}
                    placeholder="e.g. 25,000"
                    value={buyAmount}
                    onChange={(e) => onCustomChange(e.target.value)}
                  />
                </div>
                {amountError
                  ? <p className="amount-error">{amountError}</p>
                  : <p className="amount-hint">Any amount from ₦{fmt(MIN_VOUCHER)} upward.</p>}
              </div>
            )}
          </div>
          <div className="ticket rv d1">
            <div className="t-head"><img src={kasappLogo} alt="" /><span>Kasapp funding voucher</span></div>
            <div className="t-amt">{buyAmount === '' ? '₦…' : `₦${fmt(buyAmount)}`} <em>→ balance</em></div>
            <div className="t-rows">
              <div><span>Delivery</span><b>Code, shown once</b></div>
              <div><span>Redeem in</span><b>WhatsApp or Telegram</b></div>
              <div><span>Minimum</span><b>₦{fmt(MIN_VOUCHER)}</b></div>
            </div>
            <button type="button" className="btn btn-ink" disabled={!amountValid} style={!amountValid ? { opacity: 0.45, cursor: 'not-allowed' } : undefined} onClick={() => setShowBuyModal(true)}>
              Buy voucher{amountValid ? ` · ₦${fmt(buyAmount as number)}` : ''}
            </button>
          </div>
        </div>
      </section>

      <section id="faq">
        <div className="wrap">
          <div className="sec-head">
            <div className="rv"><p className="kicker">Support · Around the clock</p>
              <h2>Questions,<br /><span className="serif">answered.</span></h2></div>
            <p className="rv d1">Straight answers below, and a support assistant on this page at any hour. If you need a human, the assistant hands you over to the Kasapp team on WhatsApp.</p>
          </div>
          <div style={{ maxWidth: 860 }}>
            <FaqSection />
          </div>
        </div>
      </section>

      <section id="waitlist">
        <div className="wrap">
          <div className="sec-head">
            <div className="rv"><p className="kicker">Pilot waitlist</p>
              <h2>300 spots.<br /><span className="serif">First come, first in.</span></h2></div>
            <p className="rv d1">Kasapp is built and preparing for its pilot. Join the waitlist and we will message you on WhatsApp when your access goes live.</p>
          </div>
          <form className="waitlist waitlist-section rv" onSubmit={joinWaitlist}>
            <div className="wl-grid">
              <input type="text" required placeholder="Your name" autoComplete="name" aria-label="Your name" value={wlName} onChange={(e) => setWlName(e.target.value)} />
              <input type="tel" required placeholder="WhatsApp number" autoComplete="tel" aria-label="WhatsApp number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <input type="email" placeholder="Email (optional)" autoComplete="email" aria-label="Email, optional" value={wlEmail} onChange={(e) => setWlEmail(e.target.value)} />
              <button className="btn btn-ink" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Joining…' : 'Join waitlist'}</button>
            </div>
            <p className="wl-note">{status === 'error' ? 'Something went wrong. Please try again.' : 'No spam. One WhatsApp message when your pilot access opens.'}</p>
          </form>
        </div>
      </section>

      <div className="wrap final rv">
        <img src={kasappLogo} alt="Kasapp logo" />
        <h2>Built for fast money.<br /><span className="serif">Let’s make it useful.</span></h2>
        <p>Chat. Pay. More. Your first transfer is one message away.</p>
        <div className="hero-ctas">
          <a className="btn btn-wa" href={WA_URL} target="_blank" rel="noopener"><span className="dot" />Start on WhatsApp</a>
          <a className="btn btn-tg" href={TG_URL} target="_blank" rel="noopener"><span className="dot" />Start on Telegram</a>
        </div>
      </div>

      <footer>
        <div className="wrap">
          <div className="f-top">
            {brand}
            <nav className="f-links">
              <a href="#features" onClick={scrollToId('features')}>Features</a><a href="#how" onClick={scrollToId('how')}>How it works</a><a href="#security" onClick={scrollToId('security')}>Security</a><a href="#voucher" onClick={scrollToId('voucher')}>Voucher</a><a href="#faq" onClick={scrollToId('faq')}>FAQ</a>
              <a href={TG_URL} target="_blank" rel="noopener">Telegram</a>
              <a href="https://github.com/Balor44/kasapp2/blob/main/README.md" target="_blank" rel="noreferrer">Docs</a>
              <a href="https://x.com/kasapp_tech" target="_blank" rel="noopener">Community</a>
              <a href="mailto:admin@mykasapp.com">Contact</a>
              <a href="/privacy-policy.html">Privacy Policy</a><a href="/terms.html">Terms of Service</a>
            </nav>
          </div>
          <div className="f-legal">
            <span><b>Kasapp Technologies</b> · No 6, Asata Close, Housing Estate, Enugu, Enugu State, Nigeria</span>
            <span>Email: admin@mykasapp.com · Phone: +234 703 155 1438 · Business Name Registration No. 9775696</span>
            <span>© 2026 Kasapp Technologies. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {showBuyModal && (
        <div className="modal-backdrop" onClick={() => setShowBuyModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Purchase voucher">
            <button type="button" className="close" aria-label="Close" onClick={() => setShowBuyModal(false)}>✕</button>
            <img src={kasappLogo} alt="" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', mixBlendMode: 'multiply' }} />
            <h3 style={{ marginTop: 14 }}>Purchase Voucher</h3>
            <p className="sub">Pay via Card or Bank Transfer to generate a redeemable funding voucher code.</p>
            <form onSubmit={handlePurchaseVoucher}>
              <label>Amount (NGN)</label>
              <div className="presets">
                {PRESETS.map((amt) => (
                  <button key={amt} type="button" className={!customSelected && buyAmount === amt ? 'sel' : ''} onClick={() => selectPreset(amt)}>
                    ₦{fmt(amt)}
                  </button>
                ))}
                <button type="button" className={customSelected ? 'sel' : ''} onClick={selectCustom}>Custom</button>
              </div>
              {customSelected ? (
                <>
                  <input
                    id="custom-amount-input"
                    type="number"
                    inputMode="numeric"
                    min={MIN_VOUCHER}
                    step={100}
                    placeholder={`Custom amount (Min ₦${fmt(MIN_VOUCHER)})`}
                    value={buyAmount}
                    onChange={(e) => onCustomChange(e.target.value)}
                    style={{ marginTop: 12 }}
                  />
                  {amountError && <p className="amount-error">{amountError}</p>}
                </>
              ) : (
                <input
                  type="number"
                  inputMode="numeric"
                  min={MIN_VOUCHER}
                  value={buyAmount}
                  onChange={(e) => { setCustomSelected(true); onCustomChange(e.target.value); }}
                  style={{ marginTop: 12 }}
                  aria-label="Voucher amount in naira"
                />
              )}
              <label htmlFor="buy-phone">WhatsApp Number</label>
              <input id="buy-phone" type="tel" required placeholder="08012345678" value={buyPhone} onChange={(e) => setBuyPhone(e.target.value)} />
              <label htmlFor="buy-email">Email Address</label>
              <input id="buy-email" type="email" required placeholder="name@example.com" value={buyEmail} onChange={(e) => setBuyEmail(e.target.value)} />
              <button
                type="submit"
                className="btn btn-ink"
                disabled={isInitializing || !amountValid}
                style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: 16, opacity: isInitializing || !amountValid ? 0.5 : 1 }}
              >
                {isInitializing ? 'Connecting…' : `Pay ₦${fmt(buyAmount === '' ? 0 : buyAmount)}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
