// controllers/paymentController.js
import { stripe, stripeConfig } from '../config/stripe.js';

export const paymentController = {
  // Get Stripe publishable key (for frontend)
  getConfig: async (req, res) => {
    try {
      res.json({
        success: true,
        publishableKey: stripeConfig.publishableKey,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to get configuration',
        error: error.message,
      });
    }
  },

  // Create Checkout Session
  createCheckoutSession: async (req, res) => {
    try {
      const {
        items, // Array of {name, price, quantity, description (optional)}
        successUrl,
        cancelUrl,
      } = req.body;

      // Validate items
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Items array is required',
        });
      }

      // Format line items for Stripe
      const lineItems = items.map(item => {
        const productData = {
          name: item.name,
        };
        
        // Only add description if it exists and is not empty
        if (item.description && item.description.trim() !== '') {
          productData.description = item.description;
        }

        return {
          price_data: {
            currency: 'usd',
            product_data: productData,
            unit_amount: Math.round(item.price * 100), // Convert to cents
          },
          quantity: item.quantity || 1,
        };
      });

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        line_items: lineItems,
        mode: 'payment',
        success_url: successUrl || `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/payment-cancel`,
      });

      res.json({
        success: true,
        sessionId: session.id,
        url: session.url,
      });
    } catch (error) {
      console.error('Create Checkout Session Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create checkout session',
        error: error.message,
      });
    }
  },

  // Verify Payment (after success redirect)
  verifyPayment: async (req, res) => {
    try {
      const { session_id } = req.query;

      if (!session_id) {
        return res.status(400).json({
          success: false,
          message: 'Session ID is required',
        });
      }

      // Retrieve session details
      const session = await stripe.checkout.sessions.retrieve(session_id, {
        expand: ['payment_intent'],
      });

      // Retrieve line items separately (more reliable)
      const lineItems = await stripe.checkout.sessions.listLineItems(session_id);

      res.json({
        success: true,
        payment: {
          id: session.payment_intent,
          status: session.payment_status,
          amount: session.amount_total / 100, // Convert from cents
          currency: session.currency,
          customerEmail: session.customer_details?.email,
          items: lineItems.data.map(item => ({
            description: item.description,
            quantity: item.quantity,
            amount: item.amount_total / 100,
          })),
        },
      });
    } catch (error) {
      console.error('Verify Payment Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify payment',
        error: error.message,
      });
    }
  },
};