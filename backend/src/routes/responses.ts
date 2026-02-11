import { Router } from "express";
import { ResponseController } from "../controller/ResponseController";
import { authenticateToken, requireRole } from "../middleware/auth";
import { upsertResponseValidation } from "../middleware/responseValidation";
import { UserRole } from "../entity/User";

const router = Router();

router.use(authenticateToken);

router.get("/audit/:auditId", ResponseController.getByAudit);

router.post(
    "/",
    requireRole(UserRole.ADMIN, UserRole.AUDITOR),
    upsertResponseValidation,
    ResponseController.upsert
);

export default router;
