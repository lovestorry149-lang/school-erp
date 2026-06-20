import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { apiLimiter } from "./middleware/rateLimit.middleware";
import { errorHandler } from "./middleware/errorHandler";

import authRoutes from "./modules/auth/auth.routes";
import schoolRoutes from "./modules/school/school.routes";
import studentMgmtRoutes from "./modules/principal/student.routes";
import teacherMgmtRoutes from "./modules/principal/teacher.routes";
import classRoutes from "./modules/principal/class.routes";
import studentDashboardRoutes from "./modules/student/studentDashboard.routes";
import teacherDashboardRoutes from "./modules/teacher/teacherDashboard.routes";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(apiLimiter);

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/school", schoolRoutes);
app.use("/api/principal/students", studentMgmtRoutes);
app.use("/api/principal/teachers", teacherMgmtRoutes);
app.use("/api/principal/classes", classRoutes);
app.use("/api/student", studentDashboardRoutes);
app.use("/api/teacher", teacherDashboardRoutes);

// 404 fallback
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

app.use(errorHandler);
