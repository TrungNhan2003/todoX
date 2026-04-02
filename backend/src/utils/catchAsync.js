/**
 * Higher-order function to catch async errors in route handlers
 * Eliminates need for try-catch blocks in controllers
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => next(err));
};

export default catchAsync;
