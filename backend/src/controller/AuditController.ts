import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Audit, AuditType, AuditStandard, AuditStatus } from "../entity/Audit";
import { User } from "../entity/User";
import { validationResult } from "express-validator";

export class AuditController {
    /**
     * Get all audits for the user's organization
     * GET /api/audits
     */
    static async getAll(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditRepo = AppDataSource.getRepository(Audit);

            const audits = await auditRepo.find({
                where: { organization_id: req.user.organizationId },
                relations: ["lead_auditor"],
                order: { created_at: "DESC" }
            });

            res.json(audits.map(audit => ({
                id: audit.id,
                title: audit.title,
                description: audit.description,
                audit_type: audit.audit_type,
                standard: audit.standard,
                status: audit.status,
                start_date: audit.start_date,
                end_date: audit.end_date,
                lead_auditor_name: audit.lead_auditor ? `${audit.lead_auditor.first_name} ${audit.lead_auditor.last_name}` : "Unassigned",
                created_at: audit.created_at
            })));
        } catch (error) {
            console.error("Get audits error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get a single audit by ID
     * GET /api/audits/:id
     */
    static async getById(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditId = String(req.params.id);
            const auditRepo = AppDataSource.getRepository(Audit);

            const audit = await auditRepo.findOne({
                where: { id: auditId, organization_id: req.user.organizationId },
                relations: ["lead_auditor", "organization", "audit_checklists", "findings"]
            });

            if (!audit) {
                return res.status(404).json({ message: "Audit not found" });
            }

            res.json({
                id: audit.id,
                title: audit.title,
                description: audit.description,
                audit_type: audit.audit_type,
                standard: audit.standard,
                status: audit.status,
                start_date: audit.start_date,
                end_date: audit.end_date,
                lead_auditor: audit.lead_auditor ? {
                    id: audit.lead_auditor.id,
                    first_name: audit.lead_auditor.first_name,
                    last_name: audit.lead_auditor.last_name,
                    email: audit.lead_auditor.email
                } : null,
                checklists_count: audit.audit_checklists?.length || 0,
                findings_count: audit.findings?.length || 0,
                created_at: audit.created_at
            });
        } catch (error) {
            console.error("Get audit error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get checklist items and current responses for an audit
     * GET /api/audits/:id/checklist
     */
    static async getChecklist(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditId = String(req.params.id);
            const auditRepo = AppDataSource.getRepository(Audit);

            const audit = await auditRepo.findOne({
                where: { id: auditId, organization_id: req.user.organizationId },
                relations: [
                    "audit_checklists",
                    "audit_checklists.checklist",
                    "audit_checklists.checklist.items",
                    "responses"
                ]
            });

            if (!audit) {
                return res.status(404).json({ message: "Audit not found" });
            }

            // Flatten all items from all checklists assigned to this audit
            const items: any[] = [];
            audit.audit_checklists.forEach(ac => {
                if (ac.checklist && ac.checklist.items) {
                    ac.checklist.items.forEach(item => {
                        const response = audit.responses.find(r => r.checklist_item_id === item.id);
                        items.push({
                            id: item.id,
                            audit_checklist_id: ac.id,
                            checklist_name: ac.checklist.name,
                            control_id: item.control_reference,
                            question: item.question_text,
                            description: item.category,
                            requirement: item.required,
                            response: response ? {
                                id: response.id,
                                rating: response.rating,
                                response_text: response.response_text,
                                updated_at: response.updated_at
                            } : null
                        });
                    });
                }
            });

            res.json(items);
        } catch (error) {
            console.error("Get audit checklist error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Create a new audit
     * POST /api/audits
     */
    static async create(req: Request, res: Response) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const { title, description, audit_type, standard, start_date, end_date, lead_auditor_id } = req.body;

            const auditRepo = AppDataSource.getRepository(Audit);
            const userRepo = AppDataSource.getRepository(User);

            const leadAuditor = await userRepo.findOne({
                where: {
                    id: lead_auditor_id || req.user.userId,
                    organization_id: req.user.organizationId
                }
            });

            if (!leadAuditor) {
                return res.status(400).json({ message: "Invalid lead auditor" });
            }

            const audit = auditRepo.create({
                title,
                description,
                audit_type: audit_type || AuditType.INTERNAL,
                standard: standard || AuditStandard.ISO_27001,
                status: AuditStatus.PLANNED,
                start_date: start_date ? new Date(start_date) : undefined,
                end_date: end_date ? new Date(end_date) : undefined,
                lead_auditor_id: leadAuditor.id,
                organization_id: req.user.organizationId
            });

            await auditRepo.save(audit);

            res.status(201).json({
                message: "Audit created successfully",
                audit
            });
        } catch (error) {
            console.error("Create audit error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Update an audit
     * PUT /api/audits/:id
     */
    static async update(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditId = String(req.params.id);
            const { title, description, audit_type, standard, status, start_date, end_date, lead_auditor_id } = req.body;

            const auditRepo = AppDataSource.getRepository(Audit);
            const userRepo = AppDataSource.getRepository(User);

            const audit = await auditRepo.findOne({
                where: { id: auditId, organization_id: req.user.organizationId }
            });

            if (!audit) {
                return res.status(404).json({ message: "Audit not found" });
            }

            if (title !== undefined) audit.title = title;
            if (description !== undefined) audit.description = description;
            if (audit_type !== undefined) audit.audit_type = audit_type;
            if (standard !== undefined) audit.standard = standard;
            if (status !== undefined) audit.status = status;
            if (start_date !== undefined) audit.start_date = new Date(start_date);
            if (end_date !== undefined) audit.end_date = new Date(end_date);

            if (lead_auditor_id) {
                const leadAuditor = await userRepo.findOne({
                    where: { id: lead_auditor_id, organization_id: req.user.organizationId }
                });
                if (leadAuditor) audit.lead_auditor_id = leadAuditor.id;
            }

            await auditRepo.save(audit);

            res.json({ message: "Audit updated successfully", audit });
        } catch (error) {
            console.error("Update audit error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Delete an audit
     * DELETE /api/audits/:id
     */
    static async delete(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditId = String(req.params.id);
            const auditRepo = AppDataSource.getRepository(Audit);

            const audit = await auditRepo.findOne({
                where: { id: auditId, organization_id: req.user.organizationId }
            });

            if (!audit) {
                return res.status(404).json({ message: "Audit not found" });
            }

            await auditRepo.remove(audit);

            res.json({ message: "Audit deleted successfully" });
        } catch (error) {
            console.error("Delete audit error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get audit statistics
     * GET /api/audits/stats
     */
    static async getStats(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const auditRepo = AppDataSource.getRepository(Audit);
            const audits = await auditRepo.find({
                where: { organization_id: req.user.organizationId }
            });

            const stats = {
                total: audits.length,
                by_status: {
                    planned: audits.filter(a => a.status === AuditStatus.PLANNED).length,
                    in_progress: audits.filter(a => a.status === AuditStatus.IN_PROGRESS).length,
                    completed: audits.filter(a => a.status === AuditStatus.COMPLETED).length,
                    approved: audits.filter(a => a.status === AuditStatus.APPROVED).length
                }
            };

            res.json(stats);
        } catch (error) {
            console.error("Get audit stats error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}
