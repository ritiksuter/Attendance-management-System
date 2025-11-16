import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from 'morgan';

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
}));

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true, limit: "16kb"}));
app.use(express.static("public"));
app.use(cookieParser());
app.use(morgan('dev'));




// Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import departmentRoutes from "./routes/department.routes.js";
import newsRoutes from "./routes/news.routes.js";
import facultyRoutes from "./routes/faculty.routes.js";
import courseRoutes from "./routes/course.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import downloadRoutes from "./routes/download.routes.js";
import resultRoutes from "./routes/result.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";


app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/notification", notificationRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/department", departmentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/course", courseRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/download", downloadRoutes);
app.use("/api/result", resultRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/attendance", attendanceRoutes);


export { app };