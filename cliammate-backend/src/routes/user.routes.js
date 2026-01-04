import express from "express";
import { protect,authorize  } from "../middleware/auth.middleware.js"; // Syntax fix: Added { }
import { updateProfile} from "../controllers/auth.controller.js"; // Profile update function

const router = express.Router();

// 1. Dashboard Route: User ka data dikhane ke liye
router.get("/dashboard", protect, (req, res) => {
  res.json({
    message: "Welcome to user dashboard",
    user: req.user, // Isme role aur mobile details hongi
  });
});

// 2. Profile Update Route: Nominee aur Mandatory details bharne ke liye
// Frontend par jab user "Save Profile" dabayega, toh ye route call hoga
router.put("/profile-update", protect, authorize("user", "admin", "insurer"),updateProfile);

export default router;