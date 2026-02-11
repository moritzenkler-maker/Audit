import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Action, ActionStatus } from "../entity/Action";
import { Finding } from "../entity/Finding";
import { User } from "../entity/User";
import { validationResult } from "express-validator";

export class ActionController {
    /**
     * Get all actions for user's organization
     * GET /api/actions
     */
    static async getAll(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const actionRepo = AppDataSource.getRepository(Action);
            const findingRepo = AppDataSource.getRepository(Finding);

            // Get all findings for this organization to filter actions
            const findings = await findingRepo.createQueryBuilder("finding")
                .innerJoin("finding.audit", "audit")
                .where("audit.organization_id = :orgId", { orgId: req.user.organizationId })
                .select("finding.id")
                .getMany();

            const findingIds = findings.map(f => f.id);

            if (findingIds.length === 0) {
                return res.json([]);
            }

            // Query parameters for filtering
            const { status, finding_id, assigned_to } = req.query;

            const queryBuilder = actionRepo.createQueryBuilder("action")
                .leftJoinAndSelect("action.finding", "finding")
                .leftJoinAndSelect("action.assigned_to_user", "assigned_to")
                .where("action.finding_id IN (:...findingIds)", { findingIds });

            if (status) {
                queryBuilder.andWhere("action.status = :status", { status });
            }

            if (finding_id) {
                queryBuilder.andWhere("action.finding_id = :finding_id", { finding_id });
            }

            if (assigned_to) {
                queryBuilder.andWhere("action.assigned_to = :assigned_to", { assigned_to });
            }

            const actions = await queryBuilder
                .orderBy("action.created_at", "DESC")
                .getMany();

            res.json(actions.map(action => ({
                id: action.id,
                finding_id: action.finding_id,
                finding_title: action.finding?.title,
                title: action.title,
                description: action.description,
                status: action.status,
                assigned_to: action.assigned_to_user ? {
                    id: action.assigned_to_user.id,
                    first_name: action.assigned_to_user.first_name,
                    last_name: action.assigned_to_user.last_name
                } : null,
                due_date: action.due_date,
                completed_at: action.completed_at,
                created_at: action.created_at,
                updated_at: action.updated_at
            })));
        } catch (error) {
            console.error("Get actions error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Get a single action by ID
     * GET /api/actions/:id
     */
    static async getById(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const actionId = String(req.params.id);
            const actionRepo = AppDataSource.getRepository(Action);

            const action = await actionRepo.findOne({
                where: { id: actionId },
                relations: ["finding", "finding.audit", "assigned_to_user"]
            });

            if (!action) {
                return res.status(404).json({ message: "Action not found" });
            }

            // Security: Check organization
            if (action.finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            res.json({
                id: action.id,
                finding_id: action.finding_id,
                finding_title: action.finding.title,
                title: action.title,
                description: action.description,
                status: action.status,
                assigned_to: action.assigned_to_user ? {
                    id: action.assigned_to_user.id,
                    first_name: action.assigned_to_user.first_name,
                    last_name: action.assigned_to_user.last_name,
                    email: action.assigned_to_user.email
                } : null,
                due_date: action.due_date,
                completed_at: action.completed_at,
                created_at: action.created_at,
                updated_at: action.updated_at
            });
        } catch (error) {
            console.error("Get action error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Create a new action
     * POST /api/actions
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

            const { finding_id, title, description, assigned_to, due_date } = req.body;

            const actionRepo = AppDataSource.getRepository(Action);
            const findingRepo = AppDataSource.getRepository(Finding);
            const userRepo = AppDataSource.getRepository(User);

            // Verify finding exists and belongs to organization
            const finding = await findingRepo.findOne({
                where: { id: finding_id },
                relations: ["audit"]
            });

            if (!finding || finding.audit.organization_id !== req.user.organizationId) {
                return res.status(400).json({ message: "Invalid finding" });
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

            const action = actionRepo.create({
                finding_id,
                title,
                description,
                status: ActionStatus.OPEN,
                assigned_to: assigned_to || undefined,
                due_date: new Date(due_date)
            });

            await actionRepo.save(action);

            // Fetch with relations for response
            const savedAction = await actionRepo.findOne({
                where: { id: action.id },
                relations: ["assigned_to_user"]
            });

            res.status(201).json({
                message: "Action created successfully",
                action: {
                    id: savedAction!.id,
                    finding_id: savedAction!.finding_id,
                    title: savedAction!.title,
                    description: savedAction!.description,
                    status: savedAction!.status,
                    assigned_to: savedAction!.assigned_to_user ? {
                        id: savedAction!.assigned_to_user.id,
                        first_name: savedAction!.assigned_to_user.first_name,
                        last_name: savedAction!.assigned_to_user.last_name
                    } : null,
                    due_date: savedAction!.due_date
                }
            });
        } catch (error) {
            console.error("Create action error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Update an action
     * PUT /api/actions/:id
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

            const actionId = String(req.params.id);
            const { title, description, status, assigned_to, due_date } = req.body;

            const actionRepo = AppDataSource.getRepository(Action);
            const userRepo = AppDataSource.getRepository(User);

            const action = await actionRepo.findOne({
                where: { id: actionId },
                relations: ["finding", "finding.audit"]
            });

            if (!action) {
                return res.status(404).json({ message: "Action not found" });
            }

            // Security: Check organization
            if (action.finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            // Update fields
            if (title !== undefined) action.title = title;
            if (description !== undefined) action.description = description;
            if (due_date !== undefined) action.due_date = new Date(due_date);

            if (status !== undefined) {
                action.status = status;
                if (status === ActionStatus.COMPLETED && !action.completed_at) {
                    action.completed_at = new Date();
                } else if (status !== ActionStatus.COMPLETED) {
                    action.completed_at = undefined as any; // TypeORM treats undefined as NULL on save
                }
            }

            if (assigned_to !== undefined) {
                if (assigned_to === null) {
                    action.assigned_to = undefined;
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

                    action.assigned_to = assigned_to;
                }
            }

            await actionRepo.save(action);

            // Fetch with relations for response
            const updatedAction = await actionRepo.findOne({
                where: { id: action.id },
                relations: ["assigned_to_user"]
            });

            res.json({
                message: "Action updated successfully",
                action: {
                    id: updatedAction!.id,
                    title: updatedAction!.title,
                    description: updatedAction!.description,
                    status: updatedAction!.status,
                    assigned_to: updatedAction!.assigned_to_user ? {
                        id: updatedAction!.assigned_to_user.id,
                        first_name: updatedAction!.assigned_to_user.first_name,
                        last_name: updatedAction!.assigned_to_user.last_name
                    } : null,
                    due_date: updatedAction!.due_date,
                    completed_at: updatedAction!.completed_at
                }
            });
        } catch (error) {
            console.error("Update action error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Delete an action
     * DELETE /api/actions/:id
     */
    static async delete(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const actionId = String(req.params.id);
            const actionRepo = AppDataSource.getRepository(Action);

            const action = await actionRepo.findOne({
                where: { id: actionId },
                relations: ["finding", "finding.audit"]
            });

            if (!action) {
                return res.status(404).json({ message: "Action not found" });
            }

            // Security: Check organization
            if (action.finding.audit.organization_id !== req.user.organizationId) {
                return res.status(403).json({ message: "Access denied" });
            }

            await actionRepo.remove(action);

            res.json({ message: "Action deleted successfully" });
        } catch (error) {
            console.error("Delete action error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
}
