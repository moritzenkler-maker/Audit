import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import { UserRole } from "../entity/User";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

interface TokenPayload {
    userId: string;
    email: string;
    role: UserRole;
    organizationId: string;
}

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

/**
 * Middleware to verify JWT token
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ message: "Access token is required" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};

/**
 * Middleware to check if user has required role
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: "Authentication required" });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Insufficient permissions",
                required: allowedRoles,
                current: req.user.role
            });
        }

        next();
    };
};

/**
 * Middleware to check if user belongs to the same organization
 */
export const requireSameOrganization = (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
        return res.status(401).json({ message: "Authentication required" });
    }

    const organizationId = req.params.organizationId || req.body.organization_id;

    if (organizationId && organizationId !== req.user.organizationId) {
        return res.status(403).json({ message: "Access denied to this organization" });
    }

    next();
};
