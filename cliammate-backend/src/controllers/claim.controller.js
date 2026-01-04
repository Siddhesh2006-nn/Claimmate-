import mongoose from "mongoose";
import Claim from "../models/Claim.js";
import Policy from "../models/Policy.js";
import axios from "axios";

// 1. CREATE INITIAL CLAIM (Draft Mode)
// claim.controller.js
export const createClaim = async (req, res) => {
    try {
        const { policyNumber, claimType, description, policyId } = req.body;

        // Draft ke liye validation thodi loose rakhte hain taaki process start ho sake
        const claim = await Claim.create({
            user: req.user._id,
            policy: policyId || null, // Agar nahi hai toh null
            policyNumber: policyNumber || "DRAFT_PENDING",
            claimType: claimType || "Medical Reimbursement", // Default value
            description: description || "",
            status: "Draft",
            documents: []
        });

        // Hamesha object ke andar claim bhejien: { claim: claim }
        res.status(201).json({
            success: true,
            claim
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// 2. PYTHON AI SYNC (Webhook called by your friend's Python script)
// Smart AI Sync: Sirf specific document ko update karega URL ke basis par
export const syncAIData = async (req, res) => {
    try {
        const { claimId } = req.params;
        const { fileUrl, extractedData, confidenceScore } = req.body;
        // Note: Python script ko 'fileUrl' bhejna hoga body mein

        if (!fileUrl) {
            return res.status(400).json({ message: "fileUrl is required to sync specific document" });
        }

        const newAiStatus = confidenceScore > 0.7 ? "Verified" : "Needs Clearer Scan";

        const claim = await Claim.findOneAndUpdate(
            { _id: claimId, "documents.url": fileUrl }, // Wahi claim aur wahi document dhundo
            {
                $set: {
                    "documents.$.aiStatus": newAiStatus, // '$' matlab matching document
                    "documents.$.confidenceScore": confidenceScore,
                    "documents.$.extractedData": extractedData, // Extra data save karne ke liye
                    status: "Under Review"
                }
            },
            { new: true }
        );

        if (!claim) {
            return res.status(404).json({ message: "Claim or Document URL not found" });
        }

        res.status(200).json({
            message: "Document AI status synced successfully",
            claim
        });
    } catch (error) {
        res.status(500).json({ message: "Sync Error", error: error.message });
    }
};

// 3. UPLOAD EVIDENCE & TRIGGER PYTHON AI
export const uploadEvidence = async (req, res) => {
    // Debug 1: Check karo backend tak files aur ID pahunch bhi rahi hai ya nahi
    console.log("Files received:", req.files?.length);
    console.log("Claim ID from body:", req.body.claimId);

    try {
        const { claimId } = req.body;

        // Validation 1: Files check
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: "No files detected. Check your frontend key name (must be 'documents')" });
        }

        // Validation 2: Claim ID check
        if (!claimId) {
            return res.status(400).json({ message: "claimId is missing in the request body" });
        }

        const fileData = req.files.map(file => ({
            url: file.path, // Cloudinary URL
            aiStatus: "Uploaded",
            uploadedAt: new Date()
        }));

        // Database Update
        const claim = await Claim.findByIdAndUpdate(
            claimId,
            { $push: { documents: { $each: fileData } } },
            { new: true }
        ).populate("user", "name email");

        if (!claim) {
            return res.status(404).json({ message: "Claim not found in database. Check the ID." });
        }

        // --- AUTOMATIC TRIGGER FOR PYTHON ---
        // Ise try-catch mein rakha hai taaki Python ki wajah se user ka upload na ruke
        try {
            const PYTHON_SERVICE_URL = process.env.PYTHON_API_URL || "https://your-friend-python-api.com/analyze";

            if (process.env.PYTHON_API_URL) {
                await axios.post(PYTHON_SERVICE_URL, {
                    claimId: claim._id,
                    files: fileData.map(f => f.url),
                    callbackUrl: `${process.env.BACKEND_URL}/api/claims/sync-ai/${claim._id}`
                });
                console.log("Triggered Python Analysis for claim:", claim._id);
            }
        } catch (err) {
            console.error("Python trigger failed, but files are saved:", err.message);
        }

        // Success Response
        res.status(200).json({ success: true, claim });

    } catch (error) {
        // Asli error terminal mein dikhega
        console.error("Upload Evidence Crash:", error);
        res.status(500).json({ message: "Internal Server Error: " + error.message });
    }
};

// 4. VALIDATE & PROCESS (Gatekeeper)
export const validateForProcessing = async (req, res) => {
    try {
        const { claimId } = req.params;
        const claim = await Claim.findById(claimId);

        if (!claim) return res.status(404).json({ message: "Claim not found" });

        const needsFix = claim.documents.filter(doc => doc.aiStatus === "Needs Clearer Scan");

        if (needsFix.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Please re-upload blurry documents before processing.",
            });
        }

        claim.status = "Processing";
        await claim.save();

        res.status(200).json({ success: true, message: "Documents are valid. AI extraction in progress..." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 8. FINAL SUBMIT (User confirms the claim after AI processing)
export const finalSubmitClaim = async (req, res) => {
    try {
        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({ message: "Claim not found" });
        }

        // Check if documents were verified by Python AI first
        const hasUnverifiedDocs = claim.documents.some(doc => doc.aiStatus === "Needs Clearer Scan");

        if (hasUnverifiedDocs) {
            return res.status(400).json({
                message: "Cannot submit. AI detected blurry documents. Please re-upload."
            });
        }

        claim.status = "Submitted";
        await claim.save();

        res.json({ message: "Claim officially submitted to Insurer", claim });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// 5. UPDATE STATUS (Final Approve/Reject)
export const updateClaimStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, adminRemarks, resolvedIssues } = req.body;

        const updateData = { status, adminRemarks };

        if (status === "Approved") {
            updateData.verifiedAt = new Date();
            updateData.resolvedIssues = resolvedIssues || [];
        }

        const claim = await Claim.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        ).populate("user", "name email");

        if (!claim) return res.status(404).json({ message: "Claim not found" });

        res.status(200).json({ message: `Status updated to ${status}`, claim });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 6. GET CLAIMS (By Role)
export const getMyClaims = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'user') {
            query = { user: req.user._id };
        } else if (req.user.role === 'insurer') {
            query = { status: { $in: ["Submitted", "Under Review", "Approved", "Rejected", "Processing"] } };
        }

        const claims = await Claim.find(query)
            .populate("policy")
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.json({ success: true, count: claims.length, claims });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 7. GET SINGLE CLAIM
export const getClaimById = async (req, res) => {
    try {
        const claim = await Claim.findById(req.params.id)
            .populate("policy")
            .populate("user", "name email");

        if (!claim) return res.status(404).json({ message: "Claim not found" });

        if (claim.user._id.toString() !== req.user.id && req.user.role === 'user') {
            return res.status(403).json({ message: "Not authorized" });
        }

        res.json(claim);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};