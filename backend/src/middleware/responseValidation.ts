import { body } from "express-validator";

export const upsertResponseValidation = [
    body("audit_id")
        .notEmpty()
        .isUUID()
        .withMessage("Valid audit ID required"),
    body("checklist_item_id")
        .notEmpty()
        .isUUID()
        .withMessage("Valid checklist item ID required"),
    body("rating")
        .optional()
        .isIn(["COMPLIANT", "PARTIAL", "NON_COMPLIANT", "NOT_APPLICABLE"])
        .withMessage("Invalid rating"),
    body("response_text")
        .optional()
        .trim()
];
