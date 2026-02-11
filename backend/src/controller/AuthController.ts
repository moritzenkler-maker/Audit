import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { User, UserRole } from "../entity/User";
import { Organization } from "../entity/Organization";
import * as bcrypt from "bcrypt";
import * as jwt from "jsonwebtoken";
import { validationResult } from "express-validator";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key";
const JWT_EXPIRES_IN = "1h";
const JWT_REFRESH_EXPIRES_IN = "7d";

interface TokenPayload {
    userId: string;
    email: string;
    role: UserRole;
    organizationId: string;
}

export class AuthController {
    /**
     * Register a new user
     * POST /api/auth/register
     */
    static async register(req: Request, res: Response) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, password, first_name, last_name, organization_name, role } = req.body;

            const userRepo = AppDataSource.getRepository(User);
            const orgRepo = AppDataSource.getRepository(Organization);

            // Check if user already exists
            const existingUser = await userRepo.findOne({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ message: "User already exists" });
            }

            // Create or find organization
            let organization = await orgRepo.findOne({ where: { name: organization_name } });
            if (!organization) {
                organization = orgRepo.create({
                    name: organization_name,
                    subscription_tier: "STARTER"
                });
                await orgRepo.save(organization);
            }

            // Hash password
            const password_hash = await bcrypt.hash(password, 10);

            // Create user
            const user = userRepo.create({
                email,
                password_hash,
                first_name,
                last_name,
                role: role || UserRole.AUDITEE,
                organization_id: organization.id,
                is_active: true
            });

            await userRepo.save(user);

            // Generate tokens
            const accessToken = AuthController.generateAccessToken(user);
            const refreshToken = AuthController.generateRefreshToken(user);

            res.status(201).json({
                message: "User registered successfully",
                user: {
                    id: user.id,
                    email: user.email,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    role: user.role,
                    organization_id: user.organization_id
                },
                accessToken,
                refreshToken
            });
        } catch (error) {
            console.error("Registration error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Login user
     * POST /api/auth/login
     */
    static async login(req: Request, res: Response) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, password } = req.body;

            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOne({ where: { email } });

            if (!user) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            if (!user.is_active) {
                return res.status(403).json({ message: "Account is deactivated" });
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(password, user.password_hash);
            if (!isPasswordValid) {
                return res.status(401).json({ message: "Invalid credentials" });
            }

            // Generate tokens
            const accessToken = AuthController.generateAccessToken(user);
            const refreshToken = AuthController.generateRefreshToken(user);

            res.json({
                message: "Login successful",
                user: {
                    id: user.id,
                    email: user.email,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    role: user.role,
                    organization_id: user.organization_id
                },
                accessToken,
                refreshToken
            });
        } catch (error) {
            console.error("Login error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    /**
     * Refresh access token
     * POST /api/auth/refresh
     */
    static async refresh(req: Request, res: Response) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({ message: "Refresh token is required" });
            }

            // Verify refresh token
            const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as TokenPayload;

            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOne({ where: { id: decoded.userId } });

            if (!user || !user.is_active) {
                return res.status(403).json({ message: "Invalid refresh token" });
            }

            // Generate new access token
            const accessToken = AuthController.generateAccessToken(user);

            res.json({
                accessToken
            });
        } catch (error) {
            console.error("Token refresh error:", error);
            res.status(403).json({ message: "Invalid refresh token" });
        }
    }

    /**
     * Logout user (client-side token removal)
     * POST /api/auth/logout
     */
    static async logout(req: Request, res: Response) {
        // In a stateless JWT system, logout is handled client-side by removing tokens
        // For enhanced security, you could implement a token blacklist here
        res.json({ message: "Logout successful" });
    }

    /**
     * Get current user profile
     * GET /api/auth/me
     */
    static async me(req: Request, res: Response) {
        try {
            if (!req.user) {
                return res.status(401).json({ message: "Authentication required" });
            }

            const userId = req.user.userId;

            const userRepo = AppDataSource.getRepository(User);
            const orgRepo = AppDataSource.getRepository(Organization);

            const user = await userRepo.findOne({
                where: { id: userId }
            });

            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            const organization = await orgRepo.findOne({
                where: { id: user.organization_id }
            });

            res.json({
                id: user.id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
                organization: organization ? {
                    id: organization.id,
                    name: organization.name,
                    subscription_tier: organization.subscription_tier
                } : null
            });
        } catch (error) {
            console.error("Get profile error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    }

    // Helper methods
    private static generateAccessToken(user: User): string {
        const payload: TokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organization_id
        };

        return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    }

    private static generateRefreshToken(user: User): string {
        const payload: TokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organization_id
        };

        return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
    }
}
