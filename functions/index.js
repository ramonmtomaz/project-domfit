const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");
const mercadopago = require("mercadopago");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

setGlobalOptions({maxInstances: 10});

// Create payment preference for Mercado Pago
exports.createPreference = onRequest({cors: true}, async (req, res) => {
  mercadopago.configure({
    access_token: process.env.MP_ACCESS_TOKEN,
  });

  if (req.method !== "POST") {
    return res.status(405).json({error: "Method not allowed"});
  }

  try {
    const {items, orderId} = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({error: "Items array is required"});
    }

    // Validate items structure
    for (const item of items) {
      if (!item.title || !item.quantity || !item.unit_price) {
        return res.status(400).json({error: "Invalid item structure"});
      }
    }

    const preference = {
      items: items.map((item) => ({
        title: item.title,
        quantity: item.quantity,
        unit_price: item.unit_price,
        currency_id: "BRL",
      })),
      back_urls: {
        success: `${process.env.FRONTEND_URL}/success`,
        failure: `${process.env.FRONTEND_URL}/failure`,
        pending: `${process.env.FRONTEND_URL}/pending`,
      },
      auto_return: "approved",
      external_reference: orderId || "",
      notification_url: `${process.env.FUNCTIONS_URL || ""}/mpWebhook`,
    };

    const response = await mercadopago.preferences.create(preference);

    // Update order with preference ID if orderId provided
    if (orderId) {
      try {
        await db.collection("orders").doc(orderId).update({
          mpPreferenceId: response.body.id,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } catch (err) {
        logger.warn("Could not update order with preferenceId", err);
      }
    }

    logger.info("Payment preference created", {
      preferenceId: response.body.id,
      orderId,
    });

    res.json({
      preferenceId: response.body.id,
      init_point: response.body.init_point,
    });
  } catch (error) {
    logger.error("Error creating payment preference", error);
    res.status(500).json({error: "Internal server error"});
  }
});

// Mercado Pago webhook - receives payment notifications
exports.mpWebhook = onRequest({cors: true}, async (req, res) => {
  if (req.method !== "POST") {
    return res.status(200).send("OK");
  }

  try {
    const {type, data} = req.body;

    if (type === "payment") {
      mercadopago.configure({
        access_token: process.env.MP_ACCESS_TOKEN,
      });

      // Get payment details from MP
      const payment = await mercadopago.payment.findById(data.id);
      const paymentData = payment.body;

      logger.info("Webhook payment received", {
        paymentId: paymentData.id,
        status: paymentData.status,
        externalRef: paymentData.external_reference,
      });

      const orderId = paymentData.external_reference;

      if (orderId) {
        let orderStatus = "pending";
        if (paymentData.status === "approved") {
          orderStatus = "paid";
        } else if (paymentData.status === "rejected" ||
                   paymentData.status === "cancelled") {
          orderStatus = "failed";
        } else if (paymentData.status === "in_process" ||
                   paymentData.status === "pending") {
          orderStatus = "pending";
        }

        await db.collection("orders").doc(orderId).update({
          status: orderStatus,
          mpPaymentId: String(paymentData.id),
          mpStatus: paymentData.status,
          paidAt: orderStatus === "paid" ?
            admin.firestore.FieldValue.serverTimestamp() : null,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        logger.info("Order updated via webhook", {orderId, orderStatus});
      }
    }

    res.status(200).send("OK");
  } catch (error) {
    logger.error("Webhook error", error);
    res.status(200).send("OK"); // Always return 200 to MP
  }
});
