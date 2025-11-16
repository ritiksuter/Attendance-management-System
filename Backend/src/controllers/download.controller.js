import { Download } from "../models/Download.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createDownload = asyncHandler(async (req, res) => {
  const { title, category, fileUrl } = req.body;

  if (!title || !category || !fileUrl) {
    throw new ApiError(400, "All fields are required");
  }

  const download = await Download.create({
    title,
    category,
    fileUrl,
    uploadedBy: req.user._id, // user from auth middleware
  });

  return res
    .status(201)
    .json(new ApiResponse(201, download, "Download created successfully"));
});

const getAllDownloads = asyncHandler(async (req, res) => {
  const downloads = await Download.find()
    .populate("uploadedBy", "name email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, downloads, "Downloads fetched successfully"));
});

const getDownloadById = asyncHandler(async (req, res) => {
  const download = await Download.findById(req.params.id).populate(
    "uploadedBy",
    "name email"
  );

  if (!download) {
    throw new ApiError(404, "Download not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, download, "Download fetched successfully"));
});

const updateDownload = asyncHandler(async (req, res) => {
  const { title, category, fileUrl } = req.body;

  const updateFields = {};
  if (title) updateFields.title = title;
  if (category) updateFields.category = category;
  if (fileUrl) updateFields.fileUrl = fileUrl;

  const updatedDownload = await Download.findByIdAndUpdate(
    req.params.id,
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!updatedDownload) {
    throw new ApiError(404, "Download not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedDownload, "Download updated successfully")
    );
});

const deleteDownload = asyncHandler(async (req, res) => {
  const download = await Download.findByIdAndDelete(req.params.id);

  if (!download) {
    throw new ApiError(404, "Download not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Download deleted successfully"));
});

export {
  createDownload,
  getAllDownloads,
  getDownloadById,
  updateDownload,
  deleteDownload,
};
