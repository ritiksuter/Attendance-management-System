import mongoose from "mongoose";

const downloadSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true,
    },
    category: { 
        type: String, 
        required: true,
    },
    fileUrl: { 
        type: String, 
        required: true, 
    },
    uploadedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
    },
}, {timestamps: true});

export const Download = mongoose.model("Download", downloadSchema);