import express from "express";
import path from "path";
import taskRoute from "./routes/tasksRouters.js";
import categoryRoute from "./routes/categoryRouters.js";
import projectRoute from "./routes/projectRouters.js";
import authRoute from "./routes/authRouters.js";
import commentRoute from "./routes/commentRouters.js";
import attachmentRoute from "./routes/attachmentRouters.js";
import notificationRoute from "./routes/notificationRouters.js";
import userRoute from "./routes/userRouters.js";
import tagRoute from "./routes/tagRouters.js";
import teamRoute from "./routes/teamRouters.js";
import activityLogRoute from "./routes/activityLogRouters.js";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const PORT = process.env.PORT || 5001;
const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));
app.use("/uploads", express.static(path.resolve("uploads")));

app.use("/api/auth", authRoute);
app.use("/api/tasks", taskRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/projects", projectRoute);
app.use("/api/comments", commentRoute);
app.use("/api/attachments", attachmentRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/users", userRoute);
app.use("/api/tags", tagRoute);
app.use("/api/teams", teamRoute);
app.use("/api/activity-logs", activityLogRoute);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`server bắt đầu trên cổng ${PORT}`);
  });
});