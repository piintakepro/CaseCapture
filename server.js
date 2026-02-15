
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  console.error('CRITICAL: STRIPE_SECRET_KEY is missing.');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

// 2. Middleware
app.use(cors());

// Stripe Webhook must use raw body, everything else uses JSON
app.use((req, res, next) => {
  if (req.originalUrl === '/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// Debug Logger (Shows us what is hitting the server)
app.use((req, res, next) => {
  console.log(`Incoming: ${req.method} ${req.url}`);
  next();
});

// 3. API ROUTES (MUST BE DEFINED FIRST)

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Checkout Session Route
app.post('/api/create-checkout-session', async (req, res) => {
  console.log(`🔔 API HIT: create-checkout-session for ${req.body.email}`);

  try {
    if (!process.env.STRIPE_PRICE_ID) {
      throw new Error('Server Error: Missing STRIPE_PRICE_ID');
    }

    // Default to origin if APP_URL is not set
    const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_collection: 'always',
      customer_email: req.body.email,
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID,
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 7,
      },
      // Updated to match HashRouter (/#/) to ensure correct client-side routing
      success_url: `${appUrl}/#/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/#/signup`,
    });

    console.log('✅ Session Created:', session.url);
    res.json({ url: session.url });
  } catch (error) {
    console.error('❌ Checkout Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Portal Session Route (Added to prevent 404s)
app.post('/api/create-portal-session', async (req, res) => {
  console.log('👤 Portal Attempt:', req.body.firmId);
  try {
     // NOTE: Real implementation requires database lookup for stripeCustomerId.
     // For now, we return 501 Not Implemented so the frontend handles it gracefully instead of 404.
     res.status(501).json({ error: 'Portal not yet implemented. Please contact support to manage subscription.' });
  } catch (error) {
     console.error('❌ Portal Error:', error);
     res.status(500).json({ error: error.message });
  }
});

// 4. Static Files (MUST BE LAST)
// Serve React build files
app.use(express.static(path.join(__dirname, 'dist')));

// Catch-All Handler (For React Router)
app.get('*', (req, res) => {
  console.log('📂 Serving React App for:', req.url);
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// 5. Start Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
  console.log('--------------------------------------------------');
  console.log(`🚀 PRODUCTION SERVER STARTED on port ${PORT}`);
  console.log(`📂 Static files path: ${path.join(__dirname, 'dist')}`);
  console.log('--------------------------------------------------');
});
