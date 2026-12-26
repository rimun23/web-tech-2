function validate(validateFn) {
  return (req, res, next) => {
    if (req.body !== undefined && (req.body === null || typeof req.body !== 'object' || Array.isArray(req.body))) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Request body must be a JSON object'
        }
      });
    }

    const body = req.body || {};
    const partial = req.method === 'PATCH';
    const { errors, data } = validateFn(body, { partial });

    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: errors
        }
      });
    }

    req.body = data;
    next();
  };
}

module.exports = validate;