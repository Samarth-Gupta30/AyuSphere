import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import studyRoutes from "./routes/study.routes.js";
import trialRoutes from "./routes/trial.routes.js";
import siteRoutes from "./routes/site.routes.js";
import participantRoutes from "./routes/participant.routes.js";
import recruitmentRoutes from "./routes/recruitment.routes.js";
import visitRoutes from "./routes/visit.routes.js";
import milestoneRoutes from "./routes/milestone.routes.js";
import monitoringRoutes from "./routes/monitoring.routes.js";
import deviationRoutes from "./routes/deviation.routes.js";
import dataQueryRoutes from "./routes/dataQuery.routes.js";
import safetyEventRoutes from "./routes/safetyEvent.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import userRoutes from "./routes/user.routes.js";
import auditLogRoutes from "./routes/auditLog.routes.js";
import gmailRoutes from "./routes/gmail.routes.js";
import notificationRoutes from "./routes/notification.routes.js";


const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Clinical Trial Management System API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/gmail", gmailRoutes);
app.use("/api/studies", studyRoutes);
app.use("/api/trials", trialRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/trials", participantRoutes);
app.use("/api/trials", recruitmentRoutes);
app.use("/api/trials", visitRoutes);
app.use("/api/trials", milestoneRoutes);
app.use("/api/trials", monitoringRoutes);
app.use("/api", deviationRoutes);
app.use("/api", dataQueryRoutes);
app.use("/api/trials", safetyEventRoutes);
app.use("/api/trials", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/notifications", notificationRoutes);

export default app;


