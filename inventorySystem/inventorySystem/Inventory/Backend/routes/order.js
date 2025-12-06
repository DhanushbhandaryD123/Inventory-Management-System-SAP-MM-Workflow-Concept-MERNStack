// routes/order.js
const express = require('express');
const Order = require('../models/Order');
const Stripe = require('stripe');

let auth;
try { auth = require('../middleware/auth'); } catch { auth = null; }

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const orderRouter = express.Router();

function pickIdentity(req) {
  const userId = req.user?.id || req.body.userId || null;
  const customerEmail = req.body.email || req.body.customerEmail || null; // ✅ read email
  return { userId, customerEmail };
}

// --- GET all (admin)
orderRouter.get("/", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// --- My orders (JWT)
orderRouter.get('/my', auth ? auth : (_req, res) => res.status(401).json({ error: 'Auth required' }),
  async (req, res) => {
    try {
      const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch your orders' });
    }
  }
);

// --- By email (fallback)
orderRouter.get('/user', async (req, res) => {
  try {
    const email = (req.query.email || '').trim();
    if (!email) return res.status(400).json({ error: 'email is required' });
    const orders = await Order.find({ customerEmail: email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders for user' });
  }
});

// --- COD
orderRouter.post('/cod', async (req, res) => {
  try {
    const { items, total } = req.body;
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Items are required' });
    }
    const { userId, customerEmail } = pickIdentity(req);

    const order = await Order.create({
      items,
      total,
      paymentMode: 'COD',
      status: 'Pending',
      ...(userId ? { user: userId } : {}),
      ...(customerEmail ? { customerEmail } : {}), // ✅ save email
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: 'Server error while placing COD order' });
  }
});

// --- Stripe
orderRouter.post('/create-checkout-session', async (req, res) => {
  try {
    const { items, email, userId } = req.body;

    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Items are required' });
    }

    // 1. Save a pending order in MongoDB
    const newOrder = await Order.create({
      items,
      total: items.reduce((sum, it) => sum + it.price * it.quantity, 0),
      paymentMode: 'Stripe',
      status: 'Pending',
      ...(userId ? { user: userId } : {}),
      ...(email ? { customerEmail: email } : {}),
    });

    // 2. Build Stripe items
    const stripeItems = items.map(it => ({
      price_data: {
        currency: 'inr',
        product_data: { name: it.name },
        unit_amount: Math.round(it.price * 100),
      },
      quantity: it.quantity,
    }));

    // 3. Create checkout session with orderId in metadata
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: stripeItems,
      mode: 'payment',
      locale: 'en',
      success_url: 'http://localhost:5173/my-orders',
      cancel_url: 'http://localhost:5173/cart',
      ...(email ? { customer_email: email } : {}),
      metadata: { orderId: newOrder._id.toString() },  // ✅ orderId now exists
    });

    res.json({ id: session.id });

  } catch (err) {
    console.error('Stripe session error:', err);
    res.status(500).json({ error: 'Stripe session creation failed' });
  }
});


// --- Stripe webhook endpoint
orderRouter.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature'];

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // ✅ Payment succeeded
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        try {
          await Order.findByIdAndUpdate(orderId, { status: 'Completed' });
          console.log(`✅ Order ${orderId} marked as Completed`);
        } catch (err) {
          console.error('DB update error:', err.message);
        }
      }
    }

    res.json({ received: true });
  }
);
// Update order status
orderRouter.put("/:id", async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



module.exports = orderRouter;
