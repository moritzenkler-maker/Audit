import { Router } from "express";
import { FindingController } from "../controller/FindingController";
import { authenticateToken, requireRole } from "../middleware/auth";
import { createFindingValidation, updateFindingValidation } from "../middleware/findingValidation";
import { UserRole } from "../entity/User";

const router = Router();

// All finding routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/findings/stats
 * @desc    Get finding statistics
 * @access  Private (All authenticated users)
 */
router.get("/stats", FindingController.getStats);

/**
 * @route   GET /api/findings
 * @desc    Get all findings for user's organization
 * @access  Private (All authenticated users)
 */
router.get("/", FindingController.getAll);

/**
 * @route   GET /api/findings/:id
 * @desc    Get a single finding by ID
 * @access  Private (All authenticated users)
 */
router.get("/:id", FindingController.getById);

/**
 * @route   POST /api/findings
 * @desc    Create a new finding
 * @access  Private (Admin, Auditor)
 */
router.post(
    "/",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    createFindingValidation,
    FindingController.create
);

/**
 * @route   PUT /api/findings/:id
 * @desc    Update a finding
 * @access  Private (Admin, Auditor)
 */
router.put(
    "/:id",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    updateFindingValidation,
    FindingController.update
);

/**
 * @route   DELETE /api/findings/:id
 * @desc    Delete a finding
 * @access  Private (Admin only)
 */
router.delete(
    "/:id",
    requireRole(UserRole.ADMIN),
    FindingController.delete
);

export default router;
