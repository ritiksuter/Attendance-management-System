import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({$or: [{role: "student"}, {role: "faculty"}] });

  if (!users) {
    throw new ApiError(400, "User not found!");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, users, "Users Fetched Successfully!"));
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate(
    "department courses",
    "name code title",
  );
  if (!user) {
    throw new ApiError(404, "User not found!");
  }
  if (
    req.user.role !== "admin" &&
    req.user._id.toString() !== user._id.toString()
  ) {
    throw new ApiError(403, "Not Authorized!");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, user, "User by Id fetched successfully!"));
});

const updateUser = asyncHandler(async (req, res) => {
  const { name, email, contactNumber, department, courses } = req.body;

  let user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  if (req.user.role !== "admin" && req.user._id.toString() !== user._id.toString()) {
    throw new ApiError(403, "Not Authorized!");
  }

  let profileImageLocalPath;

  if(req.file) {
    profileImageLocalPath = req?.file?.path;
  }

  const profileImage = await uploadOnCloudinary(profileImageLocalPath);

  const updatedUser = await User.findByIdAndUpdate (
    user._id,
    {
      $set: {
        name: name || user.name,
        email: email || user.email,
        contactNumber: contactNumber || user.contactNumber,
        department: department || user.department,
        courses: courses || user.courses,
        profileImage: profileImage?.url || user.profileImage || "",
      }
    },
    {
      new: true,
    }
  );

  if(!updatedUser) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User updated successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  let user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, "User not found!");
  }
  
  // Only self or admin
  if (
    req.user.role !== "admin" &&
    req.user._id.toString() !== user._id.toString()
  ) {
    throw new ApiError(403, "Not Authorized!");
  }

  // Check old password
  const isMatch = user.isPasswordCorrect(oldPassword);
  if (!isMatch) {
    throw new ApiError(400, "Old password is incorrect!");
  }

  // Hash new password
  user.password = newPassword;
  await user.save();

  return res.status(200).json(new ApiResponse(200, user, "Password updated successfully!"));
});

const deleteUser = asyncHandler (async(req, res) => {
  if(req.user.role !== "admin") {
    throw new ApiError(403, "Not Authorized");
  }

  const user = await User.findById(req.params.id);
  if(!user) {
    throw new ApiError(404, "User not found");
  }
  await user.deleteOne();
  return res.status(200).json(new ApiResponse(200, "User deleted successfully!"));
});

export { getAllUsers, getUserById, updateUser, changePassword, deleteUser };
