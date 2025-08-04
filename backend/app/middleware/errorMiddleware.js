/**
 * Centralised error handling middleware. Any error thrown from
 * controllers or services will be caught here and an appropriate
 * response will be sent. In production you might wish to log
 * additional details or obfuscate sensitive information.
 */
export function errorHandler(err, req, res, next) {
    console.error(err); // log to server console for debugging
    const status = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    res.status(status).json({ error: message });
  }
  