// Reached when no route above matched the request.
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Central handler: normalise Mongoose errors into one stable JSON shape.
function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');
  }

  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  }

  if (err.code === 11000) {
    status = 400;
    const fields = Object.keys(err.keyValue || {});
    message = `Duplicate value for ${fields.join(', ') || 'field'}`;
  }

  if (status >= 500) {
    console.error(err);
  }

  const body = { success: false, message };

  if (process.env.NODE_ENV === 'development' && status >= 500) {
    body.stack = err.stack;
  }

  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };