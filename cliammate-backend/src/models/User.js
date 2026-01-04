import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "Invalid email address"]
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "insurer", "admin"],
      default: "user"
    },
    // New Field: To track if the user finished the /complete-profile page
    isProfileComplete: { type: Boolean, default: false },

    mobile: { type: String },
    dob: { type: Date },
    address: { type: String },

    nominee: {
      name: { type: String },
      relationship: { type: String },
      email: { type: String },
      mobile: { type: String },
      isVerified: { type: Boolean, default: false }
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);