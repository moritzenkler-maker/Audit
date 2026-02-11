import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source";
import { ControlController } from "./controller/ControlController";
import authRoutes from "./routes/auth";
import auditRoutes from "./routes/audits";
import findingRoutes from "./routes/findings";
import actionRoutes from "./routes/actions";
import responseRoutes from "./routes/responses";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
// Note: We need to bind the controller methods or define them as static/arrow functions
app.get("/controls", (req, res) => ControlController.getAll(req, res));
app.post("/controls", (req, res) => ControlController.create(req, res));

// Auth routes
app.use("/api/auth", authRoutes);

// Audit routes
app.use("/api/audits", auditRoutes);

// Finding routes
app.use("/api/findings", findingRoutes);

// Action routes
app.use("/api/actions", actionRoutes);

// Response routes
app.use("/api/responses", responseRoutes);

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/", (req, res) => {
    res.send("Audit Platform API is running");
});

AppDataSource.initialize().then(() => {
    console.log("Database connected");
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch(error => console.log(error));
