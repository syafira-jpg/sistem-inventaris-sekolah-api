const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan pada server';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Format ID tidak valid';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Data duplikat sudah terdaftar di database';
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token tidak valid';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token sudah kedaluwarsa';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;