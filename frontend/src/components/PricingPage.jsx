import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE, RAZORPAY_KEY_ID } from '../config';
import './Dashboard.css';
import '../index.css';

const PricingPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const FALLBACK_RAZORPAY_LINK = 'https://rzp.io/rzp/4PBLM9S';

  const checkout = async () => {
    try {
      setLoading(true);
      setError('');
      // Prefer Razorpay dynamic order; if unavailable fall back to Stripe; if neither, open direct payment link
      try {
        const rp = await axios.post(`${API_BASE}/api/razorpay/order`);
        if (rp.data?.order && window.Razorpay) {
          const options = {
            key: RAZORPAY_KEY_ID,
            amount: rp.data.order.amount,
            currency: rp.data.order.currency,
            name: 'ATS Analyzer Pro',
            description: 'Unlimited analyses for 30 days',
            order_id: rp.data.order.id,
            handler: function () {
              window.location.href = '/pricing?success=1';
            },
            theme: { color: '#7c3aed' }
          };
          const razor = new window.Razorpay(options);
          razor.on('payment.failed', function () { setError('Payment failed'); });
          razor.open();
          return;
        }
      } catch (_) {
        // continue to next fallback
      }

      // Final fallback: open provided payment link directly
      window.location.href = FALLBACK_RAZORPAY_LINK;
    } catch (e) {
      setError(e.response?.data?.error || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <h1 style={{ marginBottom: '0.25rem' }}>Pricing</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '2rem' }}>Start for free. Upgrade for unlimited analyses and premium AI insights.</p>
      <div className="dashboard-cards">
        <div className="card">
          <h2>Free</h2>
          <p>$0</p>
          <ul>
            <li>Up to 3 resume analyses</li>
            <li>Keyword, ATS, readability</li>
            <li>Basic AI insights</li>
          </ul>
          <button className="btn-primary" onClick={() => (window.location.href = '/analyzer')}>Try Now</button>
        </div>
        <div className="card highlight" style={{ borderColor: 'var(--brand)' }}>
          <h2>Pro</h2>
          <p>$9.99/month</p>
          <ul>
            <li>Unlimited analyses</li>
            <li>Priority AI model</li>
            <li>Advanced suggestions</li>
          </ul>
          <button className="btn-primary" onClick={checkout} disabled={loading}>{loading ? 'Redirecting…' : 'Upgrade'}</button>
        </div>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};

export default PricingPage;
