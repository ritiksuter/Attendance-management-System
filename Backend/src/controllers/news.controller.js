import { asyncHandler } from "../utils/asyncHandler.js";
import { News } from "../models/News.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/User.model.js";

const createNews = asyncHandler(async (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "faculty") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { title, content } = req.body;

  if (!title || !content) {
    throw new ApiError(400, "Title and content are required");
  }

  let localImagePath;

  if (req.file) {
    localImagePath = req.file?.path;
  }

  const image = await uploadOnCloudinary(localImagePath);

  const user = await User.findById(req.user.id);

  if (!user || !["admin"].includes(user.role)) {
    throw new ApiError(403, "Only admin or faculty can post news!");
  }

  if (!image) {
    throw new ApiError(500, "Internal server error!");
  }

  const news = await News.create({
    title,
    content,
    image: image?.url || "",
    publishedBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, news, "News created successfully!"));
});

const getAllNews = asyncHandler(async (req, res) => {
  const newsList = await News.find()
    .populate("publishedBy", "name email role")
    .sort({ createdAt: -1 });

  if (!newsList) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, newsList, "News fetched successfully!"));
});

const getNewsById = asyncHandler(async (req, res) => {
  const news = await News.findById(req.params.id).populate(
    "publishedBy",
    "name email role"
  );

  if (!news) {
    throw new ApiError(404, "News not found!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, news, "News by ID fetched successfully!"));
});

const deleteNews = asyncHandler(async (req, res) => {
  const news = await News.findById(req.params.id);
  if (!news) {
    throw new ApiError(404, "News not found!");
  }
  const user = await User.findById(req.user.id);
  if (
    !user ||
    (user.role != "admin" && news.publishedBy.toString() !== req.user.id)
  ) {
    throw new ApiError(403, "Not authorized to delete this news.");
  }
  await news.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, user, "News deleted successfully"));
});

const updateNews = asyncHandler(async (req, res) => {
  const news = await News.findById(req.params.id);

  if (!news) {
    throw new ApiError(404, "News not found!");
  }
  if (
    req.user.role !== "admin" &&
    !(
      req.user.role == "faculty" &&
      news.publishedBy.toString() === req.user._id.toString()
    )
  ) {
    throw new ApiError(403, "Access Denied");
  }

  const { title, content } = req.body;

  let localImagePath;

  if (req.files && Array.isArray(req.files.news) && req.files.news.length > 0) {
    localImagePath = req.files?.news[0]?.path;
  }

  const image = await uploadOnCloudinary(localImagePath);

  const updatedNews = await News.findByIdAndUpdate(news._id, {
    $set: {
      title: title,
      content: content,
      image: image?.url || "",
    },
  });
  
  return res
    .status(200)
    .json(new ApiResponse(200, updatedNews, "News updated successfully!"));
});

export { createNews, getAllNews, getNewsById, deleteNews, updateNews };
