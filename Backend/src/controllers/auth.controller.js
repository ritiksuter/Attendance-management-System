import { User } from "../models/User.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const options = {
  httpOnly: true,
  secure: true,
};

const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } 
  catch (error) {
    console.log(error);
    throw new ApiError(500, "Something went wrong while generating referesh and access token");
  }
};

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    department,
    enrollmentNumber,
    courses,
    contactNumber,
  } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(400, "User already exists!");
  }

  // Create new user
  const user = new User({
    name,
    email,
    password,
    role: role || "student",
    department,
    enrollmentNumber,
    courses,
    contactNumber,
  });

  await user.save();

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user!");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User Registered successfully!"));
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email && !password) {
    throw new ApiError(400, "Email and Password is a required field!");
  }

  // Check user
  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(400, "Invalid credentials!");
  }

  // Check password
  const isMatch = await user.isPasswordCorrect(password);

  if (!isMatch) {
    throw new ApiError(400, "Invalid Credentials!");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", options)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "User Logged in successsfully"
      )
    );
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate("department courses");
  if (!user) {
    throw new ApiError(404, "User not found!");
  }
  return res.status(200).json(new ApiResponse(200, user, "Profile fetched successfully"));
});

export { register, login, getProfile };
