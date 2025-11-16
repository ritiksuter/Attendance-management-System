import { Router } from "express";
import { getProfile, login, register } from "../controllers/auth.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/me").get(verifyJWT, getProfile);

export default router;