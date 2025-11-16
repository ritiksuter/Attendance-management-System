import { Router } from "express";
import { createNews, deleteNews, getAllNews, getNewsById, updateNews } from "../controllers/news.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/").get(getAllNews);

router.route("/:id").get(getNewsById);

router.route("/").post(verifyJWT, adminOnly,upload.single("news") ,createNews);

router.route("/:id").delete(verifyJWT, adminOnly, deleteNews);

router.route("/:id").put(verifyJWT, adminOnly, upload.single("news"), updateNews);

export default router;