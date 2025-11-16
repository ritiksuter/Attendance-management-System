import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { changePassword, deleteUser, getAllUsers, getUserById, updateUser } from "../controllers/user.controller.js";
import { adminOnly } from "../middleware/adminOnly.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, adminOnly, getAllUsers);
router.route("/:id").get(verifyJWT, getUserById);
router.route("/:id").put(verifyJWT, upload.single("avatar"), updateUser);
router.route("/:id").delete(verifyJWT, adminOnly, deleteUser);
router.route("/changePass/:id").put(verifyJWT, changePassword);

export default router;