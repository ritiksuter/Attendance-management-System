import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    message: {
        type: String, 
        required: true 
    },
    targetAudience: { 
        type: String, 
        enum: ["all", "students", "faculty", 'individual'],
        default: "all" 
    },
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    },
    createdBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    },
    attachment: { 
        type: String 
    },
    readBy: [{ 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    }],
}, {timestamps: true});


notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ targetAudience: 1 });
notificationSchema.index({ userId: 1 });

export const Notification = mongoose.model("Notification", notificationSchema);