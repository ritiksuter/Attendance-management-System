import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    code: { 
        type: String, 
        required: true, 
        unique: true,
    },
    department: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Department",
    },
    duration: {
        type: String 
    },
    syllabusFile: { 
        type: String 
    },
    description: { 
        type: String,
    },
    faculty: [{
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User"
    }],
    students: [{ 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    }],
}, {timestamps: true});

export const Course = mongoose.model("Course", courseSchema);