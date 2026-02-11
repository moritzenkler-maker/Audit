import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Finding, FindingSeverity, FindingStatus } from "../entity/Finding";
import { Audit } from "../entity/Audit";
import { Response as AuditResponse } from "../entity/Response";
import { User } from "../entity/User";
import { validationResult } from "express-validator";

export class FindingController {
    /**
     * Get all findings for user's organization
     * GET /api/findings
     */
    static async getAll(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const findingRepo = AppDataSource.getRepository(Finding);
            const auditRepo = AppDataSource.getRepository(Audit);

            // Get all audits for this organization to filter findings
            const audits = await auditRepo.find({
                where: { organization_id: req.user.organizationId },
                select: ["id"]
            });

            const auditIds = audits.map(a => a.id);

            if (auditIds.length === 0) {
                return res.json([]);
            }

            // Query parameters for filtering
            const { severity, status, audit_id } = req.query;

            const queryBuilder = findingRepo.createQueryBuilder("finding")
                .leftJoinAndSelect("finding.audit", "audit")
                .leftJoinAndSelect("finding.identified_by_user", "identified_by")
                .leftJoinAndSelect("finding.assigned_to_user", "assigned_to")
                .where("finding.audit_id IN (:...auditIds)", { auditIds });

            if (severity) {
                queryBuilder.andWhere("finding.severity = :severity", { severity });
            }

            if (status) {
                queryBuilder.andWhere("finding.status = :status", { status });
            }

            if (audit_id) {
                queryBuilder.andWhere("finding.audit_id = :audit_id", { audit_id });
            }

            const findings = await queryBuilder
                .orderBy("finding.created_at", "DESC")
                .getMany();

            res.json(findings.map(finding => ({
                id: finding.id,
                audit_id: finding.audit_id,
                audit_title: finding.audit?.title,
                response_id: finding.response_id,
                title: finding.title,
                description: finding.description,
                severity: finding.severity,
                category: finding.category,
                status: finding.status,
                identified_by: finding.identified_by_user ? {
                    id: finding.identified_by_user.id,
                    first_name: finding.identified_by_user.first_name,
                    last_name: finding.identified_by_user.last_name
                } : null,
                assigned_to: finding.assigned_to_user ? {
                    id: finding.assigned_to_user.id,
                    first_name: finding.assigned_to_user.first_name,
                    last_name: finding.assigned_to_user.last_name
                } : null,
                due_date: finding.due_date,
                created_at: finding.created_at,
                updated_at: finding.updated_at
            })));
        } catch (error) {
            console.error("Get findings error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get a single finding by ID
     * GET /api/findings/:id
     */
    static async getById(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const findingId = String(req.params.id);
            const findingRepo = AppDataSource.getRepository(Finding);

            const finding = await findingRepo.findOne({
                where: { id: findingId },
                relations: ["audit", "audit.organization", "identified_by_user", "assigned_to_user", "actions"]
            });

            if (!finding) {
                return res.status(404).json({ message: "Finding not found" });
            }

            // Security: Check organization
            if (finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            res.json({
                id: finding.id,
                audit_id: finding.audit_id,
                audit_title: finding.audit.title,
                response_id: finding.response_id,
                title: finding.title,
                description: finding.description,
                severity: finding.severity,
                category: finding.category,
                status: finding.status,
                identified_by: finding.identified_by_user ? {
                    id: finding.identified_by_user.id,
                    first_name: finding.identified_by_user.first_name,
                    last_name: finding.identified_by_user.last_name,
                    email: finding.identified_by_user.email
                } : null,
                assigned_to: finding.assigned_to_user ? {
                    id: finding.assigned_to_user.id,
                    first_name: finding.assigned_to_user.first_name,
                    last_name: finding.assigned_to_user.last_name,
                    email: finding.assigned_to_user.email
                } : null,
                due_date: finding.due_date,
                actions_count: finding.actions?.length || 0,
                created_at: finding.created_at,
                updated_at: finding.updated_at
            });
        } catch (error) {
            console.error("Get finding error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Create a new finding
     * POST /api/findings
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

            const { audit_id, response_id, title, description, severity, category, assigned_to, due_date } = req.body;

            const findingRepo = AppDataSource.getRepository(Finding);
            const auditRepo = AppDataSource.getRepository(Audit);
            const userRepo = AppDataSource.getRepository(User);

            // Verify audit exists and belongs to organization
            const audit = await auditRepo.findOne({
                where: {
                    id: audit_id,
                    organization_id: req.user.organizationId
                }
            });

            if (!audit) {
                return res.status(400).json({ message: "Invalid audit" });
            }

            // Verify assigned user if provided
            let assignedToUser = null;
            if (assigned_to) {
                assignedToUser = await userRepo.findOne({
                    where: {
                        id: assigned_to,
                        organization_id: req.user.organizationId
                    }
                });

                if (!assignedToUser) {
                    return res.status(400).json({ message: "Invalid assigned user" });
                }
            }

            const finding = findingRepo.create({
                audit_id,
                response_id: response_id || undefined,
                title,
                description,
                severity: severity || FindingSeverity.MEDIUM,
                category: category || "General",
                status: FindingStatus.OPEN,
                identified_by: req.user.userId,
                assigned_to: assigned_to || undefined,
                due_date: due_date ? new Date(due_date) : undefined
            });

            await findingRepo.save(finding);

            // Fetch with relations for response
            const savedFinding = await findingRepo.findOne({
                where: { id: finding.id },
                relations: ["identified_by_user", "assigned_to_user"]
            });

            res.status(201).json({
                message: "Finding created successfully",
                finding: {
                    id: savedFinding!.id,
                    audit_id: savedFinding!.audit_id,
                    title: savedFinding!.title,
                    description: savedFinding!.description,
                    severity: savedFinding!.severity,
                    category: savedFinding!.category,
                    status: savedFinding!.status,
                    identified_by: savedFinding!.identified_by_user ? {
                        id: savedFinding!.identified_by_user.id,
                        first_name: savedFinding!.identified_by_user.first_name,
                        last_name: savedFinding!.identified_by_user.last_name
                    } : null,
                    assigned_to: savedFinding!.assigned_to_user ? {
                        id: savedFinding!.assigned_to_user.id,
                        first_name: savedFinding!.assigned_to_user.first_name,
                        last_name: savedFinding!.assigned_to_user.last_name
                    } : null,
                    due_date: savedFinding!.due_date
                }
            });
        } catch (error) {
            console.error("Create finding error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Update a finding
     * PUT /api/findings/:id
     */
    static async update(req: Request, res: Response) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const findingId = String(req.params.id);
            const { title, description, severity, category, status, assigned_to, due_date } = req.body;

            const findingRepo = AppDataSource.getRepository(Finding);
            const userRepo = AppDataSource.getRepository(User);

            const finding = await findingRepo.findOne({
                where: { id: findingId },
                relations: ["audit"]
            });

            if (!finding) {
                return res.status(404).json({ message: "Finding not found" });
            }

            // Security: Check organization
            if (finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            // Update fields
            if (title !== undefined) finding.title = title;
            if (description !== undefined) finding.description = description;
            if (severity !== undefined) finding.severity = severity;
            if (category !== undefined) finding.category = category;
            if (status !== undefined) finding.status = status;
            if (due_date !== undefined) finding.due_date = new Date(due_date);

            if (assigned_to !== undefined) {
                if (assigned_to === null) {
                    finding.assigned_to = undefined;
                } else {
                    const assignedUser = await userRepo.findOne({
                        where: {
                            id: assigned_to,
                            organization_id: req.user.organizationId
                        }
                    });

                    if (!assignedUser) {
                        return res.status(400).json({ message: "Invalid assigned user" });
                    }

                    finding.assigned_to = assigned_to;
                }
            }

            await findingRepo.save(finding);

            // Fetch with relations for response
            const updatedFinding = await findingRepo.findOne({
                where: { id: finding.id },
                relations: ["identified_by_user", "assigned_to_user"]
            });

            res.json({
                message: "Finding updated successfully",
                finding: {
                    id: updatedFinding!.id,
                    title: updatedFinding!.title,
                    description: updatedFinding!.description,
                    severity: updatedFinding!.severity,
                    category: updatedFinding!.category,
                    status: updatedFinding!.status,
                    assigned_to: updatedFinding!.assigned_to_user ? {
                        id: updatedFinding!.assigned_to_user.id,
                        first_name: updatedFinding!.assigned_to_user.first_name,
                        last_name: updatedFinding!.assigned_to_user.last_name
                    } : null,
                    due_date: updatedFinding!.due_date
                }
            });
        } catch (error) {
            console.error("Update finding error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Delete a finding
     * DELETE /api/findings/:id
     */
    static async delete(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const findingId = String(req.params.id);
            const findingRepo = AppDataSource.getRepository(Finding);

            const finding = await findingRepo.findOne({
                where: { id: findingId },
                relations: ["audit"]
            });

            if (!finding) {
                return res.status(404).json({ message: "Finding not found" });
            }

            // Security: Check organization
            if (finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            await findingRepo.remove(finding);

            res.json({ message: "Finding deleted successfully" });
        } catch (error) {
            console.error("Delete finding error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get finding statistics
     * GET /api/findings/stats
     */
    static async getStats(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const findingRepo = AppDataSource.getRepository(Finding);
            const auditRepo = AppDataSource.getRepository(Audit);

            // Get all audits for this organization
            const audits = await auditRepo.find({
                where: { organization_id: req.user.organizationId },
                select: ["id"]
            });

            const auditIds = audits.map(a => a.id);

            if (auditIds.length === 0) {
                return res.json({
                    total: 0,
                    by_severity: { critical: 0, high: 0, medium: 0, low: 0 },
                    by_status: { open: 0, in_progress: 0, resolved: 0, accepted: 0 }
                });
            }

            const findings = await findingRepo.createQueryBuilder("finding")
                .where("finding.audit_id IN (:...auditIds)", { auditIds })
                .getMany();

            const stats = {
                total: findings.length,
                by_severity: {
                    critical: findings.filter(f => f.severity === FindingSeverity.CRITICAL).length,
                    high: findings.filter(f => f.severity === FindingSeverity.HIGH).length,
                    medium: findings.filter(f => f.severity === FindingSeverity.MEDIUM).length,
                    low: findings.filter(f => f.severity === FindingSeverity.LOW).length
                },
                by_status: {
                    open: findings.filter(f => f.status === FindingStatus.OPEN).length,
                    in_progress: findings.filter(f => f.status === FindingStatus.IN_PROGRESS).length,
                    resolved: findings.filter(f => f.status === FindingStatus.RESOLVED).length,
                    accepted: findings.filter(f => f.status === FindingStatus.ACCEPTED).length
                }
            };

            res.json(stats);
        } catch (error) {
            console.error("Get finding stats error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}
