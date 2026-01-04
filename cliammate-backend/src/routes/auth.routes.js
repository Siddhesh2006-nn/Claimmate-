import express from "express";
import { registerUser, loginUser, getUserDashboard,updateProfile } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js"; // Security ke liye

const router = express.Router();

// Public Routes (Bina login ke chalenge)
router.post("/register", registerUser);
router.post("/login", loginUser);


router.get("/profile", protect, (req, res) => {
    // req.user middleware (protect) se mil jayega
    res.status(200).json({
        success: true,
        user: req.user 
    });
});

router.get('/dashboard', protect, getUserDashboard);  
router.put('/update-profile', protect, updateProfile);

export default router;