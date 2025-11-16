import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { createCalendar, deleteCalendar, getAllCalendars, getCalendarById, updateCalendar } from "../controllers/calendar.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, adminOnly, upload.single("fileUrl"), createCalendar);
router.route("/").get(getAllCalendars);
router.route("/:id").get(getCalendarById);
router.route("/:id").put(verifyJWT, adminOnly, upload.single("fileUrl"), updateCalendar);
router.route("/:id").delete(verifyJWT, adminOnly, deleteCalendar);

export default router;