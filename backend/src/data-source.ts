import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "sqlite",
    database: "database.sqlite",
    synchronize: true,
    logging: true, // Enable for debugging
    entities: [
        "src/entity/Organization.ts",
        "src/entity/User.ts",
        "src/entity/Audit.ts",
        "src/entity/Checklist.ts",
        "src/entity/ChecklistItem.ts",
        "src/entity/AuditChecklist.ts",
        "src/entity/Response.ts",
        "src/entity/Finding.ts",
        "src/entity/Action.ts",
        "src/entity/Evidence.ts",
        "src/entity/AuditLog.ts",
        "src/entity/Control.ts" // Legacy, will migrate
    ],
    migrations: ["src/migration/**/*.ts"],
    subscribers: ["src/subscriber/**/*.ts"],
});
