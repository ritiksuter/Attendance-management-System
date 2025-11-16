export const isSelfOrAdminFaculty = (req, res, next) => {
  const { studentId } = req.params;

  // student can only view their own attendance
  if (req.user.role === "student" && req.user._id.toString() !== studentId) {
    return res
      .status(403)
      .json({ message: "Students can only access their own attendance." });
  }

  // admin/faculty can access any student's attendance
  next();
};