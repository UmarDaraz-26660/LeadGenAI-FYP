import express from "express";
import Stripe from "stripe";
import pool from "../db.js";

const router = express.Router();
const stripe = new Stripe("YOUR_STRIPE_SECRET_KEY");

router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        "YOUR_WEBHOOK_SECRET"
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // ✅ PAYMENT SUCCESS
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      const email = session.customer_email;

      try {
        await pool.query(
          `INSERT INTO payments (user_email, amount, status)
           VALUES ($1, $2, $3)`,
          [email, 50, "paid"]
        );

        console.log("✅ Payment saved:", email);
      } catch (err) {
        console.error("DB error:", err);
      }
    }

    res.json({ received: true });
  }
);

export default router;