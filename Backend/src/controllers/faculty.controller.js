import { Faculty } from "../models/Faculty.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Department } from "../models/Department.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const createFaculty = asyncHandler(async (req, res) => {
  const {
    name,
    designation,
    email,
    phone,
    department,
    qualifications,
    experience,
    bio,
  } = req.body;

  // check if email already exists
  const existingFaculty = await Faculty.findOne({ email });

  if (existingFaculty) {
    throw new ApiError(400, "Faculty with this email already exists");
  }

  let profileImageLocalPath;

  if (req.file) {
    profileImageLocalPath = req?.file?.path;
  }

  const profileImage = await uploadOnCloudinary(profileImageLocalPath);

  // check department validity
  if (department) {
    const deptExists = await Department.findById(department);

    if (!deptExists) {
      throw new ApiError(404, "Department not found");
    }
  }

  const faculty = new Faculty({
    name,
    designation,
    email,
    phone,
    department,
    profileImage: profileImage?.url || "",
    qualifications,
    experience,
    bio,
  });
  const savedFaculty = await faculty.save();

  if(!savedFaculty) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, faculty, "Faculty added successfully!"));
});

const getFaculties = asyncHandler(async (req, res) => {
  const faculties = await Faculty.find().populate(
    "department",
    "name code description"
  ); // only specific dept fields
  return res
    .status(200)
    .json(new ApiResponse(200, faculties, "Fetched faculties successfully!"));
});

const getFacultiesById = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id).populate(
    "department",
    "name code description"
  );

  if (!faculty) {
    throw new ApiError(404, "Faculty not found!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, faculty, "Faculty fetched by id!"));
});

const updateFaculty = asyncHandler(async (req, res) => {
  const {
    name,
    designation,
    email,
    phone,
    department,
    qualifications,
    experience,
    bio,
  } = req.body;

  const faculty = await Faculty.findById(req.params.id);

  if (!faculty) {
    throw new ApiError(404, "Faculty not found!");
  }

  let profileImageLocalPath;

  if (req.file) {
    profileImageLocalPath = req?.file?.path;
  }

  const profileImage = await uploadOnCloudinary(profileImageLocalPath);

  

  const updatedFaculty = await Faculty.findByIdAndUpdate(req.params.id, {
    $set: {
      name: name ?? faculty.name,
      designation: designation ?? faculty.designation,
      email: email ?? faculty.email,
      phone: phone ?? faculty.phone,
      department: department ?? faculty.department,
      qualifications: qualifications ?? faculty.qualifications,
      experience: experience ?? faculty.experience,
      bio: bio ?? faculty.bio,
      profileImage: profileImage ?? faculty.profileImage,
    },
  }, {new: true});

  if(!updatedFaculty) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedFaculty, "Faculty updated successfully!")
    );
});

const deleteFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) {
    throw new ApiError(404, "Faculty not found!");
  }
  await faculty.deleteOne();

  return res.status(200).json(new ApiResponse(200, {}, "Faculty deleted successfully!"));
});

export {
  createFaculty,
  getFaculties,
  getFacultiesById,
  updateFaculty,
  deleteFaculty,
};
