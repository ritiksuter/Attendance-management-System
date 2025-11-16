import { Department } from "../models/Department.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, description, hod, contactEmail, contactNumber } = req.body;

  // Check if department already exists
  const existingDept = await Department.findOne({ code });

  if (existingDept) {
    throw new ApiError(400, "Department code already exists");
  }

  const department = await Department.create ({
    name,
    code,
    description,
    hod,
    contactEmail,
    contactNumber,
  });

  if (!department) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, department, "Department created successfully!"));
});

const getAllDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().populate("hod", "name email");

  if (!departments) {
    throw new ApiError(500, "Internal server error!");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, departments, "Fetched all departments!"));
});

const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).populate("hod")

  if (!department) {
    throw new ApiError(404, "Department not found");
  }
  return res
    .status(200)
    .json(
      new ApiResponse(200, department, "Department find by id successfully!")
    );
});

const updateDepartment = asyncHandler(async (req, res) => {
  const { name, code, description, hod, contactEmail, contactNumber } = req.body;

  const department = await Department.findById(req.params.id);

  if (!department) {
    throw new ApiError(404, "Department not found");
  }

  const updatedDepartment = await Department.findByIdAndUpdate(req.params.id, {
    $set: {
      name: name ?? department.name,
      code: code ?? department.code,
      description: description ?? department.description,
      hod: hod ?? description.hod,
      contactEmail: contactEmail ?? department.contactEmail,
      contactNumber: contactNumber ?? department.contactNumber,
    }
  }, {new: true, runValidators: true});

    if(!updatedDepartment) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, updatedDepartment, "Department updated successfully!"));
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findByIdAndDelete(req.params.id);

  if (!department) {
    throw new ApiError(404, "Department not found");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Department deleted successfully"));
});


export {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};