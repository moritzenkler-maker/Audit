import { Router } from "express";
import { AuditController } from "../controller/AuditController";
import { authenticateToken, requireRole } from "../middleware/auth";
import { createAuditValidation, updateAuditValidation } from "../middleware/auditValidation";
import { UserRole } from "../entity/User";

const router = Router();

// All audit routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/audits/stats
 * @desc    Get audit statistics
 * @access  Private (All authenticated users)
 */
router.get("/stats", AuditController.getStats);

/**
 * @route   GET /api/audits
 * @desc    Get all audits for user's organization
 * @access  Private (All authenticated users)
 */
router.get("/", AuditController.getAll);

/**
 * @route   GET /api/audits/:id
 * @desc    Get a single audit by ID
 * @access  Private (All authenticated users)
 */
router.get("/:id", AuditController.getById);

/**
 * @route   GET /api/audits/:id/checklist
 * @desc    Get checklist items and responses for an audit
 * @access  Private (All authenticated users)
 */
router.get("/:id/checklist", AuditController.getChecklist);

/**
 * @route   POST /api/audits
 * @desc    Create a new audit
 * @access  Private (Admin, Auditor)
 */
router.post(
    "/",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    createAuditValidation,
    AuditController.create
);

/**
 * @route   PUT /api/audits/:id
 * @desc    Update an audit
 * @access  Private (Admin, Auditor)
 */
router.put(
    "/:id",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    updateAuditValidation,
    AuditController.update
);

/**
 * @route   DELETE /api/audits/:id
 * @desc    Delete an audit
 * @access  Private (Admin only)
 */
router.delete(
    "/:id",
    requireRole(UserRole.ADMIN),
    AuditController.delete
);

export default router;
