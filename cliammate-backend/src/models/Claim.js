import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Claim Schema mein ye field honi chahiye:
    policy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Policy', // Yeh aapke Policy model ka naam hona chahiye
      required: true
    },

    policyNumber: {
      type: String,
      required: true,
    },
    description: { type: String },
    claimType: { type: String, required: true },
    adminRemarks: { type: String },

    status: {
      type: String,
      enum: [
        "Draft",
        "Processing",
        "Under Review",
        "Submitted",
        "Approved",
        "Rejected",
      ],
      default: "Draft",
    },

    documents: [
      {
        url: {
          type: String,
        },

        docType: {
          type: String,
          default: "pending", // Hospital Bill, Discharge Summary, etc.
        },

        confidenceScore: {
          type: Number,
          default: 0,
        },

        aiStatus: {
          type: String,
          enum: [
            "Uploaded",
            "Needs Clearer Scan",
            "Verified",
            "Invalid",
          ],
          default: "Uploaded",
        },
        aiScore: {
          type: Number,
          default: 70, // Default visibility for the dashboard
        },
        verifiedAt: {
          type: Date
        },
        resolvedIssues: [String],

        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Claim", claimSchema);
