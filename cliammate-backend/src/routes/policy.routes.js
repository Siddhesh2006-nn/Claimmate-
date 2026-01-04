import express from "express";
import { addPolicy, getMyPolicies, syncPolicyAI } from "../controllers/policy.controller.js";
import { protect,  authorize} from "../middleware/auth.middleware.js";

const router = express.Router();

// Sabhi policy routes ke liye login (protect) zaroori hai
router.use(protect); 

// User apni policy add karega
router.post("/", authorize("user", "admin", "insurer"), addPolicy);

// User apni saari policies dekhega
router.get("/my-policies", getMyPolicies);

// n8n AI Sync: Ye route policy details (Inclusions/Exclusions) auto-fill karega
router.put("/sync-ai/:policyId", authorize("admin", "insurer"),syncPolicyAI);

export default router;