// src/utils/response.js

export function success(res, message, data = {}) {
  return res.status(200).json({
    status: 'success',
    message,
    data
  });
}

export function error(res, message, statusCode = 500) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}
