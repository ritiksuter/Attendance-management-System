import mongoose from "mongoose";

const newsSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    content: { 
        type: String, 
        required: true 
    },
    image: { 
        type: String
    },
    publishedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User" 
    },
    publishDate: { 
        type: Date, 
        default: Date.now 
    }
}, {timestamps: true});

export const News =  mongoose.model("News", newsSchema);
