'use strict';

function generateRandomEmail(prefix = 'test') {
  const timestamp = Date.now();
  return `${prefix}.${timestamp}@example.com`;
}

const validPassword = 'Aa1!aabb'; // Meets: 8+ chars, upper, lower, number, special

const invalidEmails = [
  'invalid-email',
  '@domain.com',
  'user@',
  'user@domain',
  'user..name@domain.com',
];

const weakPasswords = [
  '1234567', // < 8 chars
  'password', // common word
  '12345678', // only numbers
  'PASSWORD', // only uppercase
];

module.exports = {
  generateRandomEmail,
  validPassword,
  invalidEmails,
  weakPasswords,
};


