const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Firebase Auth errors
  if (err.errorInfo) {
    statusCode = 400;
    const code = err.errorInfo.code;
    if (code === 'auth/email-already-exists') message = 'User already exists with this email';
    else if (code === 'auth/user-not-found') message = 'User not found';
    else if (code === 'auth/invalid-email') message = 'Invalid email address';
    else if (code === 'auth/weak-password') message = 'Password must be at least 6 characters';
    else message = err.errorInfo.message || message;
  }

  if (typeof statusCode !== 'number' || statusCode < 100 || statusCode > 599) {
    statusCode = 500;
  }

  console.error(`[ERROR] ${statusCode} - ${message}`);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
