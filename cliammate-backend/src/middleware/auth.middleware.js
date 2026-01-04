import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * PROTECT: Checks if the user is logged in
 * Validates the JWT from the Authorization header
 */
export const protect = async (req, res, next) => {
    let token;

    // 1. Check if token exists in headers
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            // Get token from string "Bearer <token>"
            token = req.headers.authorization.split(" ")[1];

            // 2. Decode & Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Attach user to request object (excluding password)
            // This is how controllers know which user is making the request
            req.user = await User.findById(decoded.id).select("-password");

            if (!req.user) {
                return res.status(404).json({ message: "No user found with this id" });
            }

            return next(); // Proceed to controller
        } catch (error) {
            console.error("Token Verification Error:", error.message);
            return res.status(401).json({ message: "Not authorized, token failed" });
        }
    }

    // 4. If no token was found
    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }
};

/**
 * AUTHORIZE: Checks for specific roles (e.g., 'insurer', 'admin')
 * Must be used AFTER the protect middleware
 */
export const authorize = (...roles) => {
    return (req, res, next) => {
        // req.user was set in the 'protect' middleware above
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: `User role '${req.user?.role}' is not authorized to access this route` 
            });
        }
        next();
    };
};