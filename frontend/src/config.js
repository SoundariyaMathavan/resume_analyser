// API Configuration
export const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

// Payment Configuration
export const RAZORPAY_KEY_ID = process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_your_key_here';

// Feature Flags
export const ENABLE_RAZORPAY = process.env.REACT_APP_ENABLE_RAZORPAY === 'true';
export const ENABLE_STRIPE = process.env.REACT_APP_ENABLE_STRIPE === 'true';
