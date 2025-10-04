import Joi from "joi";

export const registerValidator = Joi.object({
  name: Joi.string().min(3).max(30).required().messages({
    "string.base": "Name must be a text",
    "string.empty": "Name cannot be empty",
    "string.min": "Name must be at least 3 characters",
    "any.required": "Name is required",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Please provide a valid email",
    "any.required": "Email is required",
  }),
  password: Joi.string().min(6).required().messages({
    "string.min": "Password must be at least 6 characters",
    "any.required": "Password is required",
  }),
  role: Joi.string().valid("user", "admin").default("user"),
});

export const loginValidator = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});
