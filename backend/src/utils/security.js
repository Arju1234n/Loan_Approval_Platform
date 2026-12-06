const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Recursively strip MongoDB operator keys ($...) and dotted keys from objects in-place
 * to prevent NoSQL operator injection and prototype pollution.
 */
function sanitizeInPlace(target) {
  if (!target || typeof target !== 'object') return target;

  if (Array.isArray(target)) {
    for (let i = 0; i < target.length; i += 1) {
      sanitizeInPlace(target[i]);
    }
    return target;
  }

  for (const key of Object.keys(target)) {
    if (DANGEROUS_KEYS.has(key) || key.startsWith('$') || key.includes('.')) {
      delete target[key];
      continue;
    }
    sanitizeInPlace(target[key]);
  }

  return target;
}

module.exports = { escapeRegex, sanitizeInPlace };
