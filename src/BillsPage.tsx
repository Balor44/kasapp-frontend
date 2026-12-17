import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import kasappLogo from './kasapp-logo.jpg';
import './bills.css';
import { FaqSection } from './SupportWidget';

const NAV = [
  { id: 'services', label: 'Services' },
  { id: 'how', label: 'How payment works' },
  { id: 'receipts', label: 'Receipts and refunds' },
  { id: 'support', label: 'Support' },
];

const SERVICES = [
  { title: 'Airtime', body: 'Top up any Nigerian mobile number, for yourself or for someone else.' },
  { title: 'Data', body: 'Buy data bundles across the major Nigerian networks.' },
  { title: 'Electricity', body: 'Pay prepaid and postpaid electricity bills and receive your token in chat.' },
  { title: 'Cable TV and more', body: 'Renew cable TV subscriptions and other everyday bills as they are added.' },
];

const STEPS = [
  {
    title: 'Choose in chat',
    body: 'Message the Kasapp Bills number on WhatsApp and pick a service from the menu, or simply say what you need in plain words.',
  },
  {
    title: 'Confirm the details',
    body: 'We show the biller, the phone or meter number, the amount in naira and any fee. Nothing is charged until you confirm.',
  },
  {
    title: 'Pay through a secure link',
    body: 'You receive a payment link to a hosted checkout page run by our payment partner, where you pay by bank transfer or card. We never ask you to type full account numbers or card details into WhatsApp chat.',
  },
  {
    title: 'We vend and confirm',
    body: 'Once payment is confirmed, our bills partner processes the purchase with the biller. Your receipt, and your electricity token where relevant, arrive in the same chat.',
  },
];

export default function BillsPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Kasapp Bills · Airtime, data and bills in naira, inside WhatsApp';
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bills-page">
      <header className="bills-header">
        <div className="bills-wrap bills-hbar">
          <Link className="bills-brand" to="/">
            <img src={kasappLogo} alt="Kasapp logo" />
            <span>
              <span className="bills-name">Kasapp</span>
              <span className="bills-tag">Bills · Naira · WhatsApp</span>
            </span>
          </Link>
          <nav className="bills-nav" aria-label="Kasapp Bills">
            {NAV.map((item) => (
              <button key={item.id} type="button" onClick={() => scrollTo(item.id)}>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="bills-wrap">
        <div className="bills-hero">
          <div className="bills-kicker">Kasapp Bills</div>
          <h1>
            Everyday bills, paid in naira, <span className="bills-serif">where you already chat.</span>
          </h1>
          <p className="bills-lede">
            Kasapp Bills is the naira bills service from Kasapp Technologies. You choose what to pay
            for inside WhatsApp, confirm the amount, and pay in naira through a secure payment
            link. No new app to download, and no account numbers typed into chat.
          </p>
          <div className="bills-status">
            <span className="bills-dot" aria-hidden="true" />
            Pilot in preparation. This page describes the service ahead of launch.
          </div>
        </div>

        <section id="services" className="bills-section">
          <h2>
            What you can <span className="bills-serif">pay for</span>
          </h2>
          <p>The service covers everyday Nigerian bills, all priced and paid in naira:</p>
          <div className="bills-grid">
            {SERVICES.map((service) => (
              <div className="bills-card" key={service.title}>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
              </div>
            ))}
          </div>
          <p className="bills-after-grid">
            Availability of each biller depends on our payment and vending partners, and the exact
            list is shown in chat before you pay. You always see the amount, the recipient and any
            fee before you confirm.
          </p>
        </section>

        <section id="how" className="bills-section">
          <h2>
            How payment <span className="bills-serif">works</span>
          </h2>
          <div className="bills-steps">
            {STEPS.map((step, index) => (
              <div className="bills-step" key={step.title}>
                <div className="bills-step-n">{index + 1}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="bills-note">
            <h3>The role of our partners</h3>
            <p>
              Kasapp Technologies provides the chat experience, customer support and order
              tracking. Payments are collected through a regulated Nigerian payment partner, and
              bills are vended through an approved bills aggregation partner. The partner handling
              your payment is named on the checkout page before you pay, and on your receipt
              afterwards.
            </p>
          </div>
        </section>

        <section id="receipts" className="bills-section">
          <h2>
            Receipts, refunds <span className="bills-serif">and failed orders</span>
          </h2>
          <ul className="bills-list">
            <li>
              Every completed order gets a receipt in chat with a reference number, the amount paid
              and the biller details.
            </li>
            <li>
              If payment succeeds but vending fails, we retry automatically. If it still cannot be
              completed, the amount is refunded to the account or card you paid from.
            </li>
            <li>
              If you paid and received no confirmation, do not pay again. Send us your receipt
              reference and we will trace the order with our partner.
            </li>
            <li>
              Refunds for completed purchases, such as airtime already delivered to a number,
              depend on the biller and are handled case by case through support.
            </li>
          </ul>
        </section>

        <section id="privacy" className="bills-section">
          <h2>
            Privacy <span className="bills-serif">and terms</span>
          </h2>
          <p>
            We collect only what an order needs: your WhatsApp number, the phone or meter number
            being paid for, and the order details. Payment details are entered on our payment
            partner&apos;s checkout page, not in chat, and we do not store card details.
          </p>
          <p>
            We use your information to process orders, send receipts and support you when something
            goes wrong. We do not sell personal data. Transaction messages on WhatsApp are limited
            to your orders and support; marketing messages are sent only with your consent, and you
            can opt out at any time by replying STOP.
          </p>
          <p>
            By using Kasapp Bills you agree to pay only for numbers and meters you are authorised
            to pay for, and to check recipient details before confirming, since delivered airtime
            and tokens cannot always be reversed. Full privacy and terms documents are published on
            this website and linked from the chat menu.
          </p>
        </section>

        <section id="scope" className="bills-section">
          <h2>
            One number, <span className="bills-serif">one job</span>
          </h2>
          <p>
            The Kasapp Bills WhatsApp number exists for one job: naira bills. It is used
            exclusively for this service, so the conversation you have with it will only ever be
            about airtime, data and bills paid in naira.
          </p>
          <p>
            Kasapp Technologies operates other products separately from this service. They are not
            offered, sold or supported through the Kasapp Bills number, and nothing on this page
            should be read as an offer of any other product.
          </p>
        </section>

        <section id="support" className="bills-section">
          <h2>Support</h2>
          <p>
            Questions, a missing token or a payment you need traced: reply in the same WhatsApp
            chat, or email us at <a href="mailto:admin@mykasapp.com">admin@mykasapp.com</a> with
            your receipt reference. Support is handled by Kasapp Technologies, and we will always
            tell you plainly where your order stands. The support assistant on this page answers
            at any hour, and hands you over to a human on WhatsApp when you need one.
          </p>
          <div style={{ marginTop: 24 }}>
            <FaqSection compact />
          </div>
        </section>
      </main>

      <footer className="bills-footer">
        <div className="bills-wrap bills-legal">
          <span>
            <b>Kasapp Technologies</b> · No 6, Asata Close, Housing Estate, Enugu, Enugu State,
            Nigeria
          </span>
          <span>
            Business Name Registration No. 9775696 · Email: admin@mykasapp.com · Website:
            mykasapp.com
          </span>
          <span>© 2026 Kasapp Technologies. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
