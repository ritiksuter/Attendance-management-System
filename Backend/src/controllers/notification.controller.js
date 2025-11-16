import { Notification } from "../models/Notification.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";
import { sendEmail } from "../utils/SendEmail.js";

const audienceFilterForUser = (user) => {
  const or = [{ targetAudience: "all" }];
  if (user.role === "student") or.push({ targetAudience: "students" });
  if (user.role === "faculty") or.push({ targetAudience: "faculty" });
  or.push({ targetAudience: "individual", userId: user._id });
  return { $or: or };
};

const createNotification = asyncHandler(async(req, res) => {
    const { title, message, targetAudience = "all", userId } = req.body;

    if (!title || !message) {
      throw new ApiError(400, "Title and message are required");
    }
    
    if (!["all", "students", "faculty", "individual"].includes(targetAudience)) {
        throw new ApiError(400, "Invalid targetAudience");
    }
    
    // Only admin or faculty can create
    if (!["admin", "faculty"].includes(req.user.role)) {
        throw new ApiError(403, "Only admin/faculty can create notifications");
    }
    
    // If personal notification, require valid userId
    if (targetAudience === "individual") {
        if (!userId || !mongoose.isValidObjectId(userId)) {
          throw new ApiError(400, "Valid userId required for individual notifications");
      }
    }

    let attachmentLocalPath;
    if(req.file) {
      attachmentLocalPath = req?.file?.path;
    }

    let attachment = await uploadOnCloudinary(attachmentLocalPath);


    const notification = await Notification.create({
      title,
      message,
      targetAudience,
      userId: targetAudience === "individual" ? userId : undefined,
      attachment: attachment?.url ?? "",
      createdBy: req.user._id,
    });

    if(!notification) {
        throw new ApiError(500, "Internal server error!");
    }

    if(targetAudience === "all") {
      const users = await User.find({}, "email");
      users.forEach(u => sendEmail(u.email, title, message));
    }

    if(targetAudience === "students") {
      const students = await User.find({role: "student"}, "email");
      students.forEach(s => sendEmail(s.email, title, message));
    }

    if(targetAudience === "faculty") {}

    if(targetAudience === "individual")

    return res.status(201).json(new ApiResponse(201, notification, "Notification created successfully!"));
});

const getMyNotifications = asyncHandler(async(req, res) => {
    const filter = audienceFilterForUser(req.user);
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .populate("createdBy", "name role")
      .lean();

    return res.status(200).json(new ApiResponse(200, notifications, "Fetched all notifications!"));
});

const markAsRead = asyncHandler(async(req, res) => {
    const filter = audienceFilterForUser(req.user);
    const notif = await Notification.findOne({ _id: req.params.id, ...filter });
    if (!notif) return res.status(404).json({ message: "Notification not found or not visible" });

    await Notification.updateOne(
      { _id: notif._id },
      { $addToSet: { readBy: req.user._id } }
    );

    const updated = await Notification.findById(notif._id).lean();
    res.json({ message: "Marked as read", notification: updated });

    return res.status(200).json(new ApiResponse(200, notification, "Notification marked as read"));
});

const deleteNotification = asyncHandler(async(req, res) => {
   const notif = await Notification.findById(req.params.id);
    if (!notif) return res.status(404).json({ message: "Notification not found" });

    const isCreator = notif.createdBy?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isCreator && !isAdmin) {
      return res.status(403).json({ message: "Only admin or the creator can delete" });
    }

    await notif.deleteOne();

    return res.status(200).json(new ApiResponse(200, {}, "Notification deleted successfully!"));
});

const getAllNotifications = asyncHandler(async(req, res) => {
  if(req.user.role !== "admin") {
    throw new ApiError(403, "Admins only!");
  }
  const items = await Notification.find().sort({createdAt: -1}).lean();

  if(!items) {
    throw new ApiError(500, "Internal server error!");
  }

  return res.status(200).json(new ApiResponse(200, items, "Fetched All notifications successfully!"));
});


export {getAllNotifications, createNotification, getMyNotifications, markAsRead, deleteNotification};