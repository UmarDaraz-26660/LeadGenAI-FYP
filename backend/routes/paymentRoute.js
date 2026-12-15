import express from "express";
import Stripe from "stripe";
import pool from "../db.js";

const router = express.Router();

const stripe = new Stripe("YOUR_STRIPE_SECRET_KEY");

/* ===============================
   CREATE CHECKOUT SESSION
================================ */
router.post("/create-checkout-session", async (req, res) => {
  const { email } = req.body;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      customer_email: email,

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "LeadGen AI Professional Plan",
            },
            unit_amount: 5000, // $50
          },
          quantity: 1,
        },
      ],

      success_url: "http://localhost:5173/payment-success",
      cancel_url: "http://localhost:5173/payment-cancel",
    });

    res.json({ url: session.url });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Stripe session failed" });
  }
});

export default router;