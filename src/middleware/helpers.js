const uuidSchema = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateProductId(req, res, next) {
  const { id } = req.params;
  if (id && !uuidSchema.test(id)) {
    return res.status(400).json({
      success: false,
      data: null,
      error: { code: "VALIDATION_ERROR", message: "id must be a valid UUID." },
    });
  }
  return next();
}

module.exports = { validateProductId };
