const Joi = require('joi');
const { ApiError } = require('./errorHandler');

const validateRefreshToken = (req, res, next) => {
  const schema = Joi.object({
    refreshToken: Joi.string().required(),
  });
  
  const { error } = schema.validate(req.body);
  
  if (error) {
    throw new ApiError(400, error.details[0].message);
  }
  
  next();
};

const validateMobileToken = (req, res, next) => {
  const schema = Joi.object({
    provider: Joi.string().valid('google', 'facebook').required(),
    token: Joi.string().required(),
  });
  
  const { error } = schema.validate(req.body);
  
  if (error) {
    throw new ApiError(400, error.details[0].message);
  }
  
  next();
};

module.exports = {
  validateRefreshToken,
  validateMobileToken,
};