import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createDepartment, deleteDepartment, getAllDepartments, getDepartmentById, updateDepartment } from "../controllers/department.controller.js";

const router = Router();

router.route("/").post(verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return createDepartment(req, res, next);
    }
    return res.status(403).json({ message: "Access denied" });
});

router.get("/", getAllDepartments);

router.get("/:id", getDepartmentById);

router.put("/:id", verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return updateDepartment(req, res, next);
    }
    return res.status(403).json({ message: "Access denied" });
});

router.delete("/:id", verifyJWT, (req, res, next) => {
    if(req.user.role === "admin") {
        return deleteDepartment(req, res, next);
    }
    return res.status(403).json({ message: "Access denied" });
});

export default router;