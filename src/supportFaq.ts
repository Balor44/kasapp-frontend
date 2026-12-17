/**
 * Shared support knowledge for the website. This mirrors the backend
 * knowledge base in kasapp2 src/services/support.service.ts. Keep every
 * claim true today and update both places together.
 */

export interface SupportFaq {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const SUPPORT_FAQS: SupportFaq[] = [
  {
    id: 'what-is-kasapp',
    question: 'What is Kasapp?',
    answer:
      'Kasapp is a wallet that lives inside WhatsApp and Telegram. You can send KAS to a name, a phone number, or a Kaspa address, and use everyday services like airtime, data and bills, all from chat. The pilot is in preparation and the waitlist is open.',
    keywords: ['what is kasapp', 'about kasapp', 'what does kasapp do', 'kasapp'],
  },
  {
    id: 'send-kas',
    question: 'How do I send KAS?',
    answer:
      'Inside Kasapp on WhatsApp or Telegram you can send KAS to a .k name, a .kas name, a phone number, or a Kaspa address. Kasapp shows you the resolved address and asks for your PIN before anything is sent.',
    keywords: ['send kas', 'send money', 'transfer', 'pay someone', 'send to'],
  },
  {
    id: 'names',
    question: 'What are kasapp.k and mykasapp.kas?',
    answer:
      'They are names Kasapp registered for itself. kasapp.k was registered through dotk and mykasapp.kas through KNS, and both resolve inside Kasapp, so people can pay a name instead of a long address.',
    keywords: ['kasapp.k', 'mykasapp.kas', 'dotk', 'kns', 'domain', 'name'],
  },
  {
    id: 'pilot-waitlist',
    question: 'Is Kasapp live? How do I join?',
    answer:
      'Kasapp is built and preparing for its pilot. The waitlist is open on this page, and joining it is the best way to be invited when pilot places open.',
    keywords: ['live', 'join', 'waitlist', 'pilot', 'sign up', 'signup', 'register', 'available'],
  },
  {
    id: 'bills',
    question: 'How do bills work?',
    answer:
      'The Kasapp Bills service covers airtime, data, electricity and cable TV paid in naira. It is in pilot preparation, so live vending has not started yet. The full explanation is on the bills page.',
    keywords: ['bill', 'airtime', 'data', 'electricity', 'cable', 'dstv', 'gotv', 'token', 'meter'],
  },
  {
    id: 'payment-links',
    question: 'How do I pay for a bill?',
    answer:
      'You choose the service in chat, confirm the details, then pay through a secure payment link to a hosted checkout page. Kasapp never asks you to type full account numbers or card details into WhatsApp chat.',
    keywords: ['pay for', 'payment link', 'checkout', 'card details', 'account number'],
  },
  {
    id: 'receipts-refunds',
    question: 'What about receipts and refunds?',
    answer:
      'Every order gets a receipt with a reference. If vending fails after payment, the order is retried and, where it still cannot be delivered, refunded to the source. Keep your receipt reference when you contact support.',
    keywords: ['receipt', 'refund policy', 'reference'],
  },
  {
    id: 'pin-safety',
    question: 'How is my money kept safe?',
    answer:
      'Money only leaves your Kasapp wallet after you confirm the details and enter your PIN. Never share your PIN or your recovery phrase with anyone. Kasapp support will never ask for either.',
    keywords: ['safe', 'safety', 'pin', 'secure', 'security', 'recovery phrase', 'seed'],
  },
  {
    id: 'merchant',
    question: 'Can I use Kasapp as a merchant?',
    answer:
      'Yes. Kasapp has a merchant mode you can switch to from settings in chat, so you can receive payments and see your sales. Switching back to a personal account is just as easy.',
    keywords: ['merchant', 'business', 'sell', 'shop', 'receive payment'],
  },
  {
    id: 'stablecoin-swaps',
    question: 'Can I swap USDT or USDC to naira?',
    answer:
      'Kasapp is onboarding as a merchant with Quidax, the SEC registered Nigerian exchange, to power USDT and USDC to naira swaps inside Kasapp. That rail is not live yet, so swaps are not available today.',
    keywords: ['usdt', 'usdc', 'swap', 'quidax', 'stablecoin', 'convert', 'cash out', 'naira'],
  },
  {
    id: 'fees',
    question: 'What are the fees?',
    answer:
      'Fees are always shown to you in chat before you confirm, and nothing is charged until you approve. The exact figure depends on the service, so check the confirmation screen, or ask a human if you need a specific number.',
    keywords: ['fee', 'fees', 'charge', 'cost', 'price', 'how much'],
  },
  {
    id: 'channels',
    question: 'Where can I use Kasapp?',
    answer:
      'Kasapp works inside WhatsApp and Telegram, with the same wallet on both. Start from this website, or find the Telegram bot at t.me/MyKasappBot.',
    keywords: ['whatsapp', 'telegram', 'app', 'download', 'android', 'iphone', 'ios'],
  },
  {
    id: 'contact',
    question: 'How do I reach a human?',
    answer:
      'Ask the support assistant to connect you and it will hand over to the Kasapp team on WhatsApp, or email admin@mykasapp.com. Include your receipt reference if your question is about an order.',
    keywords: ['contact', 'email', 'support', 'help', 'talk to'],
  },
];

export const ESCALATION_TRIGGERS = [
  'refund',
  'failed',
  'charged',
  'complaint',
  'complain',
  'human',
  'agent',
  'admin',
  'fraud',
  'stolen',
  'locked',
  'scam',
  'missing money',
  'debited',
  'not received',
  'wrong amount',
  'speak to someone',
  'real person',
];

export function needsEscalation(message: string): boolean {
  const text = ` ${message.toLowerCase()} `;
  return ESCALATION_TRIGGERS.some((t) => text.includes(t));
}

export function matchFaq(message: string): SupportFaq | null {
  const text = message.toLowerCase();
  let best: SupportFaq | null = null;
  let bestScore = 0;
  for (const faq of SUPPORT_FAQS) {
    let score = 0;
    for (const kw of faq.keywords) {
      if (text.includes(kw)) score += kw.includes(' ') ? 3 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }
  return bestScore > 0 ? best : null;
}
