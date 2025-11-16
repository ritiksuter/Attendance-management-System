import { ApiError } from "../utils/ApiError.js";

export const adminOnly = (req, _, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } 
  else {
    throw new ApiError(403, "Access denied: Admins only");
  }
};