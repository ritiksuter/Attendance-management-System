import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createFaculty, deleteFaculty, getFaculties, getFacultiesById, updateFaculty } from "../controllers/faculty.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({ message: "Access denied" });
}, upload.single("avatar"), createFaculty);

router.route("/").get(getFaculties);

router.route("/:id").get(getFacultiesById);

router.route("/:id").put(verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({message: "Access denied"});
}, upload.single("avatar"), updateFaculty);

router.route("/:id").delete(verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({ message: "Access denied" });
}, deleteFaculty);

export default router;