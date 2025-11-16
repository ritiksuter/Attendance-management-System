import { AcademicCalendar } from "../models/AcademicCalendar.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const createCalendar = asyncHandler(async (req, res) => {
  const { year, semester } = req.body;

  if (!year || !semester) {
    throw new ApiError(400, "Year, semester and fileUrl are required");
  }

  let fileUrlLocalPath;

  if(req.file) {
    fileUrlLocalPath = req?.file?.path;
  }

  const fileUrl = await uploadOnCloudinary(fileUrlLocalPath);

  const calendar = await AcademicCalendar.create({
    year,
    semester,
    fileUrl: fileUrl?.url,
    uploadedBy: req.user._id,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(201, calendar, "Academic calendar created successfully")
    );
});

const getAllCalendars = asyncHandler(async (req, res) => {
  const calendars = await AcademicCalendar.find()
    .populate("uploadedBy", "name email role")
    .sort({ createdAt: -1 });

    if(!calendars) {
      throw new ApiError(500, "Internal server error!");
    }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        calendars,
        "All academic calendars fetched successfully"
      )
    );
});

const getCalendarById = asyncHandler(async (req, res) => {
  const calendar = await AcademicCalendar.findById(req.params.id).populate(
    "uploadedBy",
    "name email role"
  );

  if (!calendar) throw new ApiError(404, "Calendar not found");

  return res
    .status(200)
    .json(
      new ApiResponse(200, calendar, "Academic calendar fetched successfully")
    );
});

const updateCalendar = asyncHandler(async (req, res) => {
  const updates = {};

  if (req.body.year) updates.year = req.body.year;
  if (req.body.semester) updates.semester = req.body.semester;
  if (req.body.fileUrl) updates.fileUrl = req.body.fileUrl;

  const updatedCalendar = await AcademicCalendar.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updatedCalendar) throw new ApiError(404, "Calendar not found");

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedCalendar, "Calendar updated successfully")
    );
});

const deleteCalendar = asyncHandler(async (req, res) => {
  const deletedCalendar = await AcademicCalendar.findByIdAndDelete(
    req.params.id
  );

  if (!deletedCalendar) throw new ApiError(404, "Calendar not found");

  return res
    .status(200)
    .json(
      new ApiResponse(200, {}, "Calendar deleted successfully")
    );
});

export {
  createCalendar,
  getAllCalendars,
  getCalendarById,
  updateCalendar,
  deleteCalendar,
};
