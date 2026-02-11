import { body } from "express-validator";

export const registerValidation = [
    body("email")
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),
    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage("Password must contain uppercase, lowercase, and number"),
    body("first_name")
        .trim()
        .notEmpty()
        .withMessage("First name is required"),
    body("last_name")
        .trim()
        .notEmpty()
        .withMessage("Last name is required"),
    body("organization_name")
        .trim()
        .notEmpty()
        .withMessage("Organization name is required")
];

export const loginValidation = [
    body("email")
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),
    body("password")
        .notEmpty()
        .withMessage("Password is required")
];
