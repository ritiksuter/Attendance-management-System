import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
    examName: { 
        type: String, 
        required: true 
    },
    semester: { 
        type: String, 
        required: true 
    },
    year: { 
        type: String, 
        required: true
    },
    fileUrl: { 
        type: String, 
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    publishedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    },
}, {timestamps: true});

export const Result =  mongoose.model("Result", resultSchema);