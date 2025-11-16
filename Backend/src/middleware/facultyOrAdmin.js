import { ApiError } from "../utils/ApiError.js";

export const isAdminOrFaculty = (req, res, next) => {
    if (req.user.role === "admin" || req.user.role === "faculty") {
        next();
    } 
    else {
        throw new ApiError(403, "Access denied: Admins and faculty only");
    }
}