import { Attendance } from "../models/Attendance.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const markAttendance = asyncHandler(async (req, res) => {
    const { courseId, studentId, date, status } = req.body;

    if(!courseId && !studentId) {
        throw new ApiError(401, "Give courseID and the studentID, to mark the attendance of a particular student!");
    }

    const attendance = await Attendance.findOneAndUpdate(
        {course: courseId, student: studentId, date},    // Filter
        {status, markedBy: req.user._id},               // Update
        {new: true, upsert: true, runValidators: true}
    );

    if(!attendance) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(201).json(new ApiResponse(201, attendance, "Attendance marked successfully!"));
});

const updateAttendance = asyncHandler(async (req, res) => {
    const {attendanceId} = req.params;
    const {status} = req.body;

    if(!attendanceId && status) {
        throw new ApiError(401, "Please provide attendanceId and status");
    }

    const updatedAttendance = await Attendance.findByIdAndUpdate(
        attendanceId,
        {status},
        {new: true, runValidators: true},
    );

    if(!updatedAttendance) {
        throw new ApiError(404, "Attendance record not found");
    }

    return res.status(200).json(new ApiResponse(200, updatedAttendance, "Attendance updated successfully!"));
});

const getStudentAttendance = asyncHandler(async (req, res) => {
    const {studentId} = req.params;

    if(!studentId) {
        throw new ApiError(401, "Please provide studentId");
    }

    const records = await Attendance.find({student: studentId}).populate("course", "name code").populate("markedBy", "name email");

    if(!records) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, records, "Attendance of a student fetched successfully!"));
});

const getCourseAttendance = asyncHandler(async (req, res) => {
    const {courseId} = req.params;

    if(!courseId) {
        throw new ApiError(401, "Please provide courseID");
    }

    const records = await Attendance.find({course: courseId}).populate("student", "name email").populate("markedBy", "name email");

    if(!records) {
        throw new ApiError(500, "Internal server error");
    }

    return res.status(200).json(new ApiResponse(200, records, "Course Attendance of all the students fetched successfully!"));
});

const deleteAttendance = asyncHandler(async (req, res) => {
    const {attendanceId} = req.params;

    if(!attendanceId) {
        throw new ApiError(401, "Please provide attendanceID");
    }

    const deletedAttendance = await Attendance.findByIdAndDelete(attendanceId);

    if(!deletedAttendance) {
        throw new ApiError(404, "Attendance record not found!");
    }

    return res.status(200).json(new ApiResponse(200, {}, "Attendance deleted successfully!"));
});

const calculateAttendancePercentage = asyncHandler(async(req, res) => {
    const { studentId, courseId } = req.params;

    if(!studentId && !courseId) {
        throw new ApiError(401, "Provide StudentID and courseID.");
    }

    const totalClasses = await Attendance.countDocuments({student: studentId, course: courseId});

    if(!totalClasses) {
        throw new ApiError(500, "Internal server error!");
    }

    const presentClasses = await Attendance.countDocuments({student: studentId, course: courseId, status: "Present"});

    if(!presentClasses) {
        throw new ApiError(500, "Internal server error!");
    }

    const percentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(2) : 0;      // toFixed(2) means it will give two digits after decimal.

    if(!percentage) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, {studentId, courseId, totalClasses, presentClasses, percentage: `${percentage}%`}, "Percentage calculated successfully!"));
});

const getCourseAttendanceReport = asyncHandler(async(req, res) => {
    const {courseId} = req.params;

    if(!courseId) {
        throw new ApiError(401, "Please provide courseID");
    }

    const students = await Attendance.distinct("student", {course: courseId});

    if(!students) {
        throw new ApiError(500, "Internal server error!");
    }

    let report = [];

    for (let studentId of students) {
        const totalClasses = await Attendance.countDocuments({student: studentId, course: courseId});

        if(!totalClasses) {
            throw new ApiError(500, "Internal server error!");
        }

        const presentClasses = await Attendance.countDocuments({ student: studentId, course: courseId, status: "Present" });

        if(!presentClasses) {
            throw new ApiError(500, "Internal server error!");
        }
        
        const percentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(2) : 0;

        if(!percentage) {
            throw new ApiError(500, "Internal server error!");
        }
        
        const student = await User.findById(studentId).select("name email");

        if(!student) {
            throw new ApiError(500, "Internal server error!");
        }

        report.push({
            student,
            totalClasses,
            presentClasses,
            percentage: `${percentage}%`,
        });
    }

    return res.status(200).json(new ApiResponse(200, report, "Report fetched successfully!"));
});

export {
  markAttendance,
  updateAttendance,
  getStudentAttendance,
  getCourseAttendance,
  deleteAttendance,
  calculateAttendancePercentage,
  getCourseAttendanceReport,
};