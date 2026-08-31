function success(res, data, status = 200) {
  return res.status(status).json({
    success: true,
    data,
    error: null,
  });
}

function failure(res, status, code, message, details = null) {
  const body = {
    success: false,
    data: null,
    error: { code, message },
  };
  if (details) body.error.details = details;
  return res.status(status).json(body);
}

module.exports = { success, failure };
