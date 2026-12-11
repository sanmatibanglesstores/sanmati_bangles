/**
 * Payment Service
 * Keeps payment method validation and future UPI/Razorpay integration isolated
 * from controllers. Toggling `upiEnabled` in Settings enables UPI without
 * modifying order placement logic elsewhere.
 */
const PAYMENT_METHODS = Object.freeze({
  COD: 'COD',
  UPI: 'UPI',
});

const validatePaymentMethod = (paymentMethod, settings, orderTotal) => {
  const method = paymentMethod || PAYMENT_METHODS.COD;

  if (!Object.values(PAYMENT_METHODS).includes(method)) {
    const err = new Error('Unsupported payment method.');
    err.statusCode = 400;
    throw err;
  }

  if (method === PAYMENT_METHODS.COD) {
    if (!settings.codEnabled) {
      const err = new Error('Cash on Delivery is currently disabled.');
      err.statusCode = 400;
      throw err;
    }
    if (settings.minCodOrderAmount > 0 && orderTotal < settings.minCodOrderAmount) {
      const err = new Error(
        `Minimum order amount for Cash on Delivery is ₹${settings.minCodOrderAmount}.`
      );
      err.statusCode = 400;
      throw err;
    }
    return {
      paymentMethod: PAYMENT_METHODS.COD,
      initialPaymentStatus: 'Pending',
    };
  }

  // UPI reserved for future Razorpay/UPI gateway activation
  if (method === PAYMENT_METHODS.UPI) {
    if (!settings.upiEnabled) {
      const err = new Error('UPI / Online Payment is coming soon. Please use Cash on Delivery.');
      err.statusCode = 400;
      throw err;
    }
    return {
      paymentMethod: PAYMENT_METHODS.UPI,
      initialPaymentStatus: 'Pending',
    };
  }

  return { paymentMethod: PAYMENT_METHODS.COD, initialPaymentStatus: 'Pending' };
};

module.exports = {
  PAYMENT_METHODS,
  validatePaymentMethod,
};
