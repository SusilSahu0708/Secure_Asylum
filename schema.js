const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  price: Joi.number().min(0).required(),
  location: Joi.string().required(),
  country: Joi.string().required(),
  category: Joi.string().required(),
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
  image: Joi.string().allow("", null),
});

module.exports.reviewSchema = Joi.object({
  rating: Joi.number().required(),
  comment: Joi.string().required(),
});

module.exports.bookingSchema = Joi.object({
  checkIn: Joi.date().required(),
  checkOut: Joi.date().greater(Joi.ref("checkIn")).required(),
  guests: Joi.number().integer().min(1).required(),
});
