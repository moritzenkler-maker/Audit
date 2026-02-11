import { body } from "express-validator";

export const createActionValidation = [
    body("finding_id")
        .notEmpty()
        .withMessage("Finding ID is required")
        .isUUID()
        .withMessage("Invalid finding ID"),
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
    body("due_date")
        .notEmpty()
        .withMessage("Due date is required")
        .isISO8601()
        .withMessage("Invalid due date format"),
    body("assigned_to")
        .optional()
        .isUUID()
        .withMessage("Invalid assigned user ID")
];

export const updateActionValidation = [
    body("title")
        .optional()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must be between 3 and 200 characters"),
    body("description")
        .optional()
        .trim(),
    body("status")
        .optional()
        .isIn(["OPEN", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
        .withMessage("Invalid status"),
    body("due_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid due date format"),
    body("assigned_to")
        .optional()
        .isUUID()
        .withMessage("Invalid assigned user ID")
];
