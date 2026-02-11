import { body } from "express-validator";

export const createFindingValidation = [
    body("audit_id")
        .notEmpty()
        .withMessage("Audit ID is required")
        .isUUID()
        .withMessage("Invalid audit ID"),
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must be between 3 and 200 characters"),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    body("severity")
        .optional()
        .isIn(["CRITICAL", "HIGH", "MEDIUM", "LOW"])
        .withMessage("Invalid severity"),
    body("category")
        .optional()
        .trim(),
    body("assigned_to")
        .optional()
        .isUUID()
        .withMessage("Invalid assigned user ID"),
    body("due_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid due date format")
];

export const updateFindingValidation = [
    body("title")
        .optional()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must be between 3 and 200 characters"),
    body("description")
        .optional()
        .trim(),
    body("severity")
        .optional()
        .isIn(["CRITICAL", "HIGH", "MEDIUM", "LOW"])
        .withMessage("Invalid severity"),
    body("category")
        .optional()
        .trim(),
    body("status")
        .optional()
        .isIn(["OPEN", "IN_PROGRESS", "RESOLVED", "ACCEPTED"])
        .withMessage("Invalid status"),
    body("assigned_to")
        .optional()
        .isUUID()
        .withMessage("Invalid assigned user ID"),
    body("due_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid due date format")
];
