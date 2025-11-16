import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema ({
    name: {
        type: String, 
        required: true,
    },
    code: { 
        type: String, 
        required: true, 
        unique: true,
    },
    description: {
        type: String,
    },
    hod: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Faculty"
    },
    contactEmail: { 
        type: String 
    },
    contactNumber: { 
        type: String 
    },
}, {timestamps: true});

export const Department =  mongoose.model("Department", departmentSchema);