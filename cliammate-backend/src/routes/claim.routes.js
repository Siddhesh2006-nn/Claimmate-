import express from "express";
import upload from "../config/cloudinary.js";
import { 
    createClaim, 
    getMyClaims, 
    getClaimById, 
    syncAIData, 
    finalSubmitClaim,
    uploadEvidence,
    validateForProcessing,
    updateClaimStatus
} from "../controllers/claim.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { protectPythonService } from "../middleware/service.middleware.js";

const router = express.Router();

// Sabhi routes ke liye login hona zaroori hai
router.use(protect);

// --- 1. SPECIFIC POST/GET ROUTES (Hamesha Upar) ---

// Naya claim register karna (Draft mode)
router.post("/create", createClaim);

// User apne saare claims dekh sake
router.get("/my-claims", getMyClaims);

// Bulk Upload: Bills aur documents Cloudinary par bhejta hai
router.post("/upload-bulk", upload.array("documents", 10), uploadEvidence);

// Process: AI validation start karne ke liye Gatekeeper
router.post("/process/:claimId", validateForProcessing);


// --- 2. PUT/PATCH ROUTES (Status aur AI Sync) ---

// n8n AI Sync: AI extraction ke baad data bharna
router.put("/sync-ai/:claimId", authorize("admin", "insurer"),protectPythonService, syncAIData);

// Final Submit: User ki taraf se claim final karna
router.patch("/submit/:id", finalSubmitClaim);

// Admin/Insurer ke liye Status update
router.patch("/status/:id", authorize("insurer", "admin"), updateClaimStatus);


// --- 3. DYNAMIC PARAMETER ROUTES (Hamesha Sabse Neeche) ---

// Single claim details (ID based search)
// Ise neeche rakhne se 'upload-bulk' error nahi aayega.
router.get("/:id", getClaimById);

export default router;