import { Result } from "../models/Result.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/SendEmail.js";

const createResult = asyncHandler(async (req, res) => {
  const { examName, semester, year, fileUrl, student } = req.body;

  if (!examName || !semester || !year || !fileUrl || !student) {
    throw new ApiError(400, "All fields are required");
  }

  const result = await Result.create({
    examName,
    semester,
    year,
    fileUrl,
    student,
    publishedBy: req.user?._id,
  });

  if(!result) {
    throw new ApiError(500, "Internal server error!");
  }

  const studentData = await User.findById(student).select("name email");

  if(!studentData) {
    throw new ApiError(500, "Internal server error!");
  }

  await sendEmail({to: studentData?.email, subject: `Your ${examName} Result has been declared!`, text: `Hello, your result for ${examName} (${semester} - ${year} is now available)`, html: `<p>Hello,</p> <p>Your result for <strong>${examName}</strong> (${semester} - ${year}) is now available.</p> <p>You can view/download it here: <a href="${fileUrl}">${fileUrl}</a></p> <p>Regards,<br/>University Examination Cell</p>`});

  return res
    .status(201)
    .json(new ApiResponse(201, result, "Result created successfully"));
});

const getMyResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ student: req.user._id })
    .populate("student", "name email")
    .populate("publishedBy", "name email");

    if(!results) {
        throw new ApiError(500, "Internal server error!");
    }

  return res
    .status(200)
    .json(new ApiResponse(200, results, "Result fetched successfully"));
});

const updateResult = asyncHandler(async (req, res) => {
  const { id } = req.params;

    // Fetch existing result
    const existingResult = await Result.findById(id);
    if (!existingResult) {
      throw new ApiError(404, "Result not found");
    }

    // Merge existing values with new ones
    const updatedData = {
      examName: req.body.examName ?? existingResult.examName,
      semester: req.body.semester ?? existingResult.semester,
      year: req.body.year ?? existingResult.year,
      fileUrl: req.body.fileUrl ?? existingResult.fileUrl,
      student: req.body.student ?? existingResult.student,
      publishedBy: req.user._id ?? existingResult.publishedBy,
    };

    const updatedResult = await Result.findByIdAndUpdate(id, updatedData, {
      new: true,
      runValidators: true,
    });

    if(!updateResult) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, updatedResult, "Result updated successfully"));
});

const deleteResult = asyncHandler(async (req, res) => {
  const { id } = req.params;
    const deletedResult = await Result.findByIdAndDelete(id);

    if (!deletedResult) {
      throw new ApiError(404, "Result not found");
    }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Result deleted successfully"));
});

// const getAllResults = asyncHandler(async (req, res) => {
//   const results = await Result.find().populate("publishedBy", "name email");

//   if (!results) {
//     throw new ApiError(500, "Internal server error!");
//   }

//   return res
//     .status(200)
//     .json(new ApiResponse(200, results, "Fetched all results successfully!"));
// });

export {
  createResult,
  getMyResults,
  updateResult,
  deleteResult,
//   getAllResults,
};
