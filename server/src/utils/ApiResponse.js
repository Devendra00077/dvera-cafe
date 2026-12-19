export function sendSuccess(res, statusCode, message, data = null, meta = undefined) {
  const payload = {
    success: true,
    message,
    ...(data !== null ? { data } : {}),
    ...(meta !== undefined ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
}
