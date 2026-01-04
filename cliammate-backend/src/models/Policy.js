import mongoose from "mongoose";

const policySchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  policyNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  insurerName: { 
    type: String, 
    required: true 
  },
  policyType: { 
    type: String, 
    enum: ["Health", "Life", "Motor","Bike", "Home", "Travel", "Other"], 
    required: true 
  },
  isActive: { type: Boolean, default: true },
  // Section 2.5: AI in inclusions/exclusions ko extraction ke baad bharega
  inclusions: [String],
  exclusions: [String],
  coverageAmount: { 
    type: Number 
  },
  expiryDate: { 
    type: Date 
  },
  documentUrl: { 
    type: String // Cloudinary URL of the original policy PDF
  }
}, { timestamps: true });

export default mongoose.model("Policy", policySchema);