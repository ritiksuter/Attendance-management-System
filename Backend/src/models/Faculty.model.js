import mongoose from "mongoose";

const facultySchema = new mongoose.Schema ({
    name: { 
        type: String, 
        required: true,
    },
    designation: { 
        type: String 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true 
    },
    phone: { 
        type: String
    },
    department: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
    },
    profileImage: { 
        type: String 
    },
    qualifications: { 
        type: String 
    },
    experience: { 
        type: String 
    },
    bio: { 
        type: String 
    },
}, {timestamps: true});

export const Faculty = mongoose.model("Faculty", facultySchema);
