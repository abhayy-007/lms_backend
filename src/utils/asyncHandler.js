/**
 * Wraps async Express route handlers and forwards rejected promises to `next`.
 * @param {Function} fn
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
