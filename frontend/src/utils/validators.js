export const isValidPhone = (phone) => /^[6-9]\d{9}$/.test((phone || '').trim());

export const isValidPincode = (pincode) => /^\d{6}$/.test((pincode || '').trim());

export const isValidEmail = (email) =>
  !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
