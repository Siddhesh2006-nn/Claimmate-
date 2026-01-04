import User from "../models/User.js";
import Claim from "../models/Claim.js";
import Policy from "../models/Policy.js";
import jwt from "jsonwebtoken";

/**
 * Generate JWT Token Helper
 */
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES || '1d' }
    );
};

// 1. REGISTER
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role, mobile } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(409).json({ message: "User already exists" });

        const user = await User.create({
            name,
            email,
            password,
            role: role || "user",
            mobile
        });

        const token = generateToken(user);

        res.status(201).json({
            message: "User registered successfully",
            token,
            role: user.role,
            user: { 
                id: user._id, 
                name: user.name, 
                email: user.email,
                mobile: user.mobile,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 2. LOGIN
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken(user);

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. GET DASHBOARD DATA
export const getUserDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // 1. Fetch User
        const user = await User.findById(userId).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        // 2. Fetch Policies and Claims Parallelly (Fast Performance)
        const [policies, activeClaimsCount, recentClaims] = await Promise.all([
            Policy.find({ user: userId }),
            Claim.countDocuments({ 
                user: userId, 
                status: { $in: ["Submitted", "Under Review", "Processing"] } 
            }),
            Claim.find({ user: userId }).sort({ updatedAt: -1 }).limit(3)
        ]);

        // 3. Activity Mapping
        const activities = recentClaims.map(claim => ({
            id: claim._id,
            title: `Claim ${claim.status}`,
            description: `${claim.claimType} - ${claim.policyNumber}`,
            status: claim.status, // Add status color coding on frontend
            date: new Date(claim.updatedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short'
            })
        }));

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                isProfileComplete: user.isProfileComplete,
                trustPoints: user.trustPoints || 1250,
                healthScore: user.healthScore || 85,
                policies: policies,
                activeClaimsCount: activeClaimsCount,
                activities: activities
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Dashboard fetch failed", error: error.message });
    }
};

// 4. UPDATE PROFILE (Smart logic)
export const updateProfile = async (req, res) => {
    try {
        const { mobile, address, nomineeName, dob } = req.body;
        
        // Check if all mandatory fields are present to mark profile as complete
        const isComplete = Boolean(mobile && address && nomineeName);

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { 
                $set: { 
                    ...req.body, 
                    isProfileComplete: isComplete 
                } 
            },
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json({
            success: true,
            message: isComplete ? "Profile complete!" : "Profile updated (incomplete)",
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({ message: "Error updating profile", error: error.message });
    }
};