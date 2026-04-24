const { stripe, PLANS } = require('../config/stripe');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Listing = require('../models/Listing');

exports.createCheckoutSession = async (req, res, next) => {
  try {
    const { plan, listingId } = req.body;

    if (!plan || !PLANS[plan]) {
      return res.status(400).json({ success: false, message: 'Invalid plan selected' });
    }

    if (plan === 'basic') {
      return res.status(400).json({ success: false, message: 'Basic plan is free, no payment needed' });
    }

    const planConfig = PLANS[plan];

    let customerId = req.user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        name: req.user.name,
        metadata: { userId: req.user.id },
      });
      customerId = customer.id;
      await User.findByIdAndUpdate(req.user.id, { stripeCustomerId: customerId });
    }

    const sessionParams = {
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${planConfig.name} Plan - Student Boarding Hub`,
              description: `${planConfig.name} listing plan for ${planConfig.duration} days`,
            },
            unit_amount: planConfig.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/payment/cancel`,
      metadata: {
        userId: req.user.id,
        plan,
        listingId: listingId || '',
      },
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    await Transaction.create({
      user: req.user.id,
      listing: listingId || null,
      plan,
      amount: planConfig.price,
      paymentStatus: 'pending',
      stripeSessionId: session.id,
      expiresAt: new Date(Date.now() + planConfig.duration * 24 * 60 * 60 * 1000),
    });

    res.status(200).json({
      success: true,
      data: { sessionId: session.id, url: session.url },
    });
  } catch (error) {
    next(error);
  }
};

exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { userId, plan, listingId } = session.metadata;

    try {
      const transaction = await Transaction.findOneAndUpdate(
        { stripeSessionId: session.id },
        {
          paymentStatus: 'succeeded',
          stripePaymentIntentId: session.payment_intent,
          transactionDate: new Date(),
        },
        { new: true }
      );

      if (transaction) {
        const planConfig = PLANS[plan];
        const expiresAt = new Date(Date.now() + planConfig.duration * 24 * 60 * 60 * 1000);

        await User.findByIdAndUpdate(userId, {
          plan,
          planExpiresAt: expiresAt,
        });

        if (listingId) {
          await Listing.findByIdAndUpdate(listingId, {
            plan,
            isFeatured: planConfig.featured,
            planExpiresAt: expiresAt,
          });
        }
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
    }
  }

  if (event.type === 'checkout.session.expired' || event.type === 'payment_intent.payment_failed') {
    const session = event.data.object;
    await Transaction.findOneAndUpdate(
      { stripeSessionId: session.id },
      { paymentStatus: 'failed' }
    );
  }

  res.status(200).json({ received: true });
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    const transaction = await Transaction.findOne({ stripeSessionId: sessionId });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (session.payment_status === 'paid' && transaction.paymentStatus !== 'succeeded') {
      transaction.paymentStatus = 'succeeded';
      transaction.stripePaymentIntentId = session.payment_intent;
      await transaction.save();

      const { plan } = transaction;
      const planConfig = PLANS[plan];
      const expiresAt = new Date(Date.now() + planConfig.duration * 24 * 60 * 60 * 1000);

      await User.findByIdAndUpdate(transaction.user, { plan, planExpiresAt: expiresAt });

      if (transaction.listing) {
        await Listing.findByIdAndUpdate(transaction.listing, {
          plan,
          isFeatured: planConfig.featured,
          planExpiresAt: expiresAt,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        paymentStatus: session.payment_status,
        transaction,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Transaction.countDocuments({ user: req.user.id });
    const transactions = await Transaction.find({ user: req.user.id })
      .populate('listing', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: {
        transactions,
        pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPlans = async (req, res) => {
  const plans = Object.entries(PLANS).map(([key, plan]) => ({
    id: key,
    ...plan,
    price: plan.price / 100,
  }));

  res.status(200).json({ success: true, data: { plans } });
};
