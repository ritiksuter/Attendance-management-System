import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createCourse, deleteCourse, getAllCourses, getCourseById, updateCourse } from "../controllers/course.controller.js";

const router = Router();

router.route("/").post(verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({ message: "Access denied" });
}, createCourse);

router.route("/").get(getAllCourses);

router.route("/:id").get(getCourseById);

router.route("/:id").put(verifyJWT, (req, res, next) => {
    if (req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({ message: "Access denied" });
}, updateCourse);

router.route("/:id").delete(verifyJWT, (req, res, next) => {
    if (req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({ message: "Access denied" });
}, deleteCourse);

export default router;