import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createNotification, deleteNotification, getMyNotifications, markAsRead } from "../controllers/notification.controller.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { upload } from "../middleware/multer.middleware.js";
import { isAdminOrFaculty } from "../middleware/facultyOrAdmin.js";

const router = Router();

router.route("/").post(verifyJWT, isAdminOrFaculty, upload.single("attachment"), createNotification);
router.route("/").get(verifyJWT, getMyNotifications);
router.route("/:id/read").put(verifyJWT, markAsRead);
router.route("/:id").delete(verifyJWT, deleteNotification);
router.route("/all").get(verifyJWT, adminOnly ,deleteNotification);

export default router;