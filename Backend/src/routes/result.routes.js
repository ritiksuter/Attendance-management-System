import {Router} from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { createResult, deleteResult, getMyResults, updateResult } from "../controllers/result.controller.js";

const router = Router();

router.route("/").post(verifyJWT, adminOnly, createResult);
router.route("/my").get(verifyJWT, getMyResults);
router.route("/:id").put(verifyJWT, adminOnly, updateResult);
router.route("/:id").delete(verifyJWT, adminOnly, deleteResult);

export default router;