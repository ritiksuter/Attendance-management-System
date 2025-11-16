import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { isAdminOrFaculty } from "../middleware/facultyOrAdmin.js";
import { calculateAttendancePercentage, deleteAttendance, getCourseAttendance, getCourseAttendanceReport, getStudentAttendance, markAttendance, updateAttendance } from "../controllers/attendance.controller.js";
import { isSelfOrAdminFaculty } from "../middleware/selfOrAdminOrFaculty.js";

const router = Router();

router.route("/mark").post(verifyJWT, isAdminOrFaculty, markAttendance);

router.route("/:attendanceId").put(verifyJWT, isAdminOrFaculty, updateAttendance);

router.route("/:attendanceId").delete(verifyJWT, isAdminOrFaculty, deleteAttendance);

router.route("/student/:studentId").get(verifyJWT, isSelfOrAdminFaculty, getStudentAttendance);

router.route("/course/:courseId").get(verifyJWT, isAdminOrFaculty, getCourseAttendance);

router.route("/percentage/:studentId/:courseId").get(verifyJWT, isSelfOrAdminFaculty, calculateAttendancePercentage);

router.route("/report/:courseId").get(verifyJWT, isAdminOrFaculty, getCourseAttendanceReport);

export default router;