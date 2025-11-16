import mongoose from "mongoose";

const academicCalendarSchema = new mongoose.Schema({
    year: { 
        type: String, 
        required: true 
    },
    semester: { 
        type: String,
        required: true 
    },
    fileUrl: { 
        type: String, 
        required: true 
    },
    uploadedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    },
}, {timestamps: true});

export const AcademicCalendar = mongoose.model("AcademicCalendar", academicCalendarSchema);