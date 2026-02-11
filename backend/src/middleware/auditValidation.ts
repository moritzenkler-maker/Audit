import { body } from "express-validator";

export const createAuditValidation = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must be between 3 and 200 characters"),
    body("description")
        .optional()
        .trim(),
    body("audit_type")
        .optional()
        .isIn(["INTERNAL", "EXTERNAL", "CERTIFICATION", "SURVEILLANCE"])
        .withMessage("Invalid audit type"),
    body("standard")
        .optional()
        .isIn(["ISO_27001", "SOC_2", "ISO_9001", "GDPR", "CUSTOM"])
        .withMessage("Invalid standard"),
    body("start_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),
    body("end_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format")
        .custom((value, { req }) => {
            if (req.body.start_date && value) {
                if (new Date(value) < new Date(req.body.start_date)) {
                    throw new Error("End date must be after start date");
                }
            }
            return true;
        }),
    body("lead_auditor_id")
        .optional()
        .isUUID()
        .withMessage("Invalid lead auditor ID")
];

export const updateAuditValidation = [
    body("title")
        .optional()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must be between 3 and 200 characters"),
    body("description")
        .optional()
        .trim(),
    body("audit_type")
        .optional()
        .isIn(["INTERNAL", "EXTERNAL", "CERTIFICATION", "SURVEILLANCE"])
        .withMessage("Invalid audit type"),
    body("standard")
        .optional()
        .isIn(["ISO_27001", "SOC_2", "ISO_9001", "GDPR", "CUSTOM"])
        .withMessage("Invalid standard"),
    body("status")
        .optional()
        .isIn(["PLANNED", "IN_PROGRESS", "COMPLETED", "APPROVED", "CANCELLED"])
        .withMessage("Invalid status"),
    body("start_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date format"),
    body("end_date")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date format"),
    body("lead_auditor_id")
        .optional()
        .isUUID()
        .withMessage("Invalid lead auditor ID")
];
