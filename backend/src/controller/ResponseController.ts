import { Request, Response as ExprResponse } from "express";
import { AppDataSource } from "../data-source";
import { Response, ResponseRating } from "../entity/Response";
import { Audit } from "../entity/Audit";
import { ChecklistItem } from "../entity/ChecklistItem";
import { validationResult } from "express-validator";

export class ResponseController {
    /**
     * Get all responses for a specific audit
     * GET /api/responses/audit/:auditId
     */
    static async getByAudit(req: Request, res: ExprResponse) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditId = String(req.params.auditId);
            const responseRepo = AppDataSource.getRepository(Response);
            const auditRepo = AppDataSource.getRepository(Audit);

            // Verify audit exists and belongs to organization
            const audit = await auditRepo.findOne({
                where: { id: auditId, organization_id: req.user.organizationId }
            });

            if (!audit) {
                return res.status(404).json({ message: "Audit not found" });
            }

            const responses = await responseRepo.find({
                where: { audit_id: auditId },
                relations: ["checklist_item", "auditor", "auditee"]
            });

            res.json(responses);
        } catch (error) {
            console.error("Get responses error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Upsert a response (create or update)
     * POST /api/responses
     */
    static async upsert(req: Request, res: ExprResponse) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const { audit_id, checklist_item_id, response_text, rating, auditee_id } = req.body;

            const responseRepo = AppDataSource.getRepository(Response);
            const auditRepo = AppDataSource.getRepository(Audit);

            // Verify audit belongs to organization
            const audit = await auditRepo.findOne({
                where: { id: audit_id, organization_id: req.user.organizationId }
            });

            if (!audit) {
                return res.status(400).json({ message: "Invalid audit" });
            }

            // Check if response already exists
            let response = await responseRepo.findOne({
                where: { audit_id, checklist_item_id }
            });

            if (!response) {
                response = responseRepo.create({
                    audit_id,
                    checklist_item_id,
                    auditor_id: req.user.userId
                });
            }

            // Update fields
            if (response_text !== undefined) response.response_text = response_text;
            if (rating !== undefined) response.rating = rating;
            if (auditee_id !== undefined) response.auditee_id = auditee_id;

            // Always update auditor to last person who touched it
            response.auditor_id = req.user.userId;

            await responseRepo.save(response);

            res.json({
                message: "Response recorded successfully",
                response
            });
        } catch (error) {
            console.error("Upsert response error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}
