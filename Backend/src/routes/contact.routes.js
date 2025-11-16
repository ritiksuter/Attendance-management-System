import {Router} from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { createMessage, deleteMessage, getAllMessages, getMessageById } from "../controllers/contact.controller.js";

const router = Router();

router.route("/").post(verifyJWT ,createMessage);
router.route("/").get(verifyJWT, adminOnly, getAllMessages);
router.route("/:id").get(verifyJWT, adminOnly, getMessageById);
router.route("/:id").delete(verifyJWT, adminOnly, deleteMessage);

export default router;