import { Router } from "express";
import { createDownload, deleteDownload, getAllDownloads, getDownloadById, updateDownload } from "../controllers/download.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";

const router = Router();

router.route("/").get(getAllDownloads);

router.route("/:id").get(getDownloadById);

router.route("/").post(verifyJWT, adminOnly, createDownload);

router.route("/:id").put(verifyJWT, adminOnly, updateDownload);

router.route("/:id").delete(verifyJWT, adminOnly, deleteDownload);

export default router;