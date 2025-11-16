import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Department } from "../models/Department.model.js";
import { Course } from "../models/Course.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const createCourse = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Access Denied");
  }

  const {
    title,
    code,
    department,
    duration,
    syllabusFile,
    description,
    faculty,
    students,
  } = req.body;

  // ✅ Ensure department exists
  if (department) {
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      throw new ApiError(404, "Department not found");
    }
  }

  const course = new Course({
    title,
    code,
    department,
    duration,
    syllabusFile,
    description,
    faculty,
    students,
  });
  await course.save();

  if(!course) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, course, "Course created successfully!"));
});

const getAllCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find()
    .populate("department", "name code") // show dept name/code
    .populate("faculty", "name email") // show faculty info
    .populate("students", "name email"); // show student info

  if (!courses) {
    throw new ApiError(404, "Course not found!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, courses, "Courses fetched successfully!"));
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate("department", "name code")
    .populate("faculty", "name email")
    .populate("students", "name email");

  if (!course) {
    throw new ApiError(404, "Course not found!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, course, "Course fetched by its id!"));
});

const updateCourse = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Access Denied!");
  }

  const courseId = req.params.id;
  let course = await Course.findById(courseId);

  if(!course) {
    throw new ApiError(404, "Course not found!");
  }

  const {
    title,
    code,
    department,
    duration,
    syllabusFile,
    description,
    faculty,
    students,
  } = req.body;

  const updatedCourse = await Course.findByIdAndUpdate(
    req.params.id,
    {
      title: title ?? course.title,
      code: code ?? course.code,
      department: department ?? course?.department,
      duration: duration ?? course.duration,
      syllabusFile: syllabusFile ?? course.syllabusFile,
      description: description ?? course.description,
      faculty: faculty ?? course.faculty,
      students: students ?? course.students,
    },
    { new: true, runValidators: true }
  );

  if (!updatedCourse) {
    throw new ApiError(404, "Course not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedCourse, "Course updated successfully!"));
});

const deleteCourse = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Access Denied!");
  }

  const deletedCourse = await Course.findByIdAndDelete(req.params.id);
  if (!deletedCourse) {
    throw new ApiError(404, "Course not found!");
  }

  return res.status(200).json(new ApiResponse(200, {}, "Course deleted successfully"));
});

export {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};