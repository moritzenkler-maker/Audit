import { Router } from "express";
import { ActionController } from "../controller/ActionController";
import { authenticateToken, requireRole } from "../middleware/auth";
import { createActionValidation, updateActionValidation } from "../middleware/actionValidation";
import { UserRole } from "../entity/User";

const router = Router();

// All action routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/actions
 * @desc    Get all actions for user's organization
 * @access  Private (All authenticated users)
 */
router.get("/", ActionController.getAll);

/**
 * @route   GET /api/actions/:id
 * @desc    Get a single action by ID
 * @access  Private (All authenticated users)
 */
router.get("/:id", ActionController.getById);

/**
 * @route   POST /api/actions
 * @desc    Create a new action
 * @access  Private (Admin, Auditor)
 */
router.post(
    "/",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    createActionValidation,
    ActionController.create
);

/**
 * @route   PUT /api/actions/:id
 * @desc    Update an action
 * @access  Private (All authenticated users - users can update actions assigned to them)
 */
router.put(
    "/:id",
    updateActionValidation,
    ActionController.update
);

/**
 * @route   DELETE /api/actions/:id
 * @desc    Delete an action
 * @access  Private (Admin, Auditor)
 */
router.delete(
    "/:id",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    ActionController.delete
);

export default router;
