import { ContactMessage } from "../models/ContactMessage.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/SendEmail.js";

const createMessage = asyncHandler(async(req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      throw new ApiError(400, "All fields are required!");
    }

    const newMessage = await ContactMessage.create ({
      name,
      email,
      subject,
      message,
    });

    if(!newMessage) {
      throw new ApiError(500, "Internal server error!");
    }

    // Send acknowledgement to user
    const sendEmailAddress = await sendEmail({to: email, subject, html: `<p>Hi ${name},</p> <p> Thanks for reaching out. Our team will get back to you soon. </p>`, from: "onboarding@resend.dev"});


    if(!sendEmailAddress?.data?.id && sendEmailAddress?.error?.statusCode >= 400) {
      throw new ApiError(403, "Reciepient not verified !");
    }

    return res.status(201).json(new ApiResponse(201, newMessage, "Message created successfully!"));
});

const getAllMessages = asyncHandler(async(req, res) => {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });

    if(!messages) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, messages, "Fetched messages successfully!"));
});

const getMessageById = asyncHandler(async(req, res) => {
    const message = await ContactMessage.findById(req.params.id);

    if (!message) {
      throw new ApiError(404, "Message not found");
    }

    return res.status(200).json(new ApiResponse(200, message, "Fetched message by id"));
});

const deleteMessage = asyncHandler(async(req, res) => {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    return res.status(200).json(new ApiResponse(200, {}, "Message deleted successfully!"));
});


export {createMessage, getAllMessages, getMessageById, deleteMessage};