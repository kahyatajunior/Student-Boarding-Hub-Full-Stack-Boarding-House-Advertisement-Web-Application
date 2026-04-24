const Stripe = require('stripe');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PLANS = {
  basic: {
    name: 'Basic',
    price: 0,
    maxListings: 2,
    featured: false,
    priority: 0,
    duration: null,
    priceId: null,
  },
  standard: {
    name: 'Standard',
    price: 2999,
    maxListings: 10,
    featured: false,
    priority: 1,
    duration: 30,
    priceId: process.env.STRIPE_STANDARD_PRICE_ID,
  },
  premium: {
    name: 'Premium',
    price: 5999,
    maxListings: -1,
    featured: true,
    priority: 2,
    duration: 30,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID,
  },
};

module.exports = { stripe, PLANS };
