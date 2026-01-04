import Policy from "../models/Policy.js";

// 1. ADD NEW POLICY (Initial Upload)
export const addPolicy = async (req, res) => {
  try {
    // 1. Destructure wahi karein jo Postman se bhej rahe hain
    const { policyNumber, provider, policyType, startDate, endDate, policyPdfUrl } = req.body;

    // 2. Validation check
    if (!policyNumber || !provider || !policyType) {
      return res.status(400).json({ message: "Essential fields are missing" });
    }

    // 3. Naya Policy create karein (Schema keys ke saath match karke)
    const policy = await Policy.create({
      policyNumber,
      insurerName: provider, // 'provider' ko 'insurerName' mein map karein
      policyType,
      expiryDate: endDate,   // 'endDate' ko 'expiryDate' mein map karein
      documentUrl: policyPdfUrl,
      user: req.user._id,
      isActive: true
    });

    res.status(201).json({
      message: "Policy added. AI is now extracting details...",
      policy
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. n8n AI SYNC FOR POLICY (Section 2.5 & 2.7)
// Ye endpoint n8n use karega Inclusions/Exclusions bharne ke liye
export const syncPolicyAI = async (req, res) => {
  try {
    const { policyId } = req.params;
    const { exclusions, inclusions, requiredDocuments, coverageAmount } = req.body;

    const updatedPolicy = await Policy.findByIdAndUpdate(
      policyId,
      { 
        $set: { 
          exclusions, 
          inclusions, 
          requiredDocuments, 
          coverageAmount 
        } 
      },
      { new: true }
    );

    res.status(200).json({ message: "Policy AI Analysis Complete", updatedPolicy });
  } catch (error) {
    res.status(500).json({ message: "AI Sync Error", error: error.message });
  }
};

// 3. GET USER POLICIES
export const getMyPolicies = async (req, res) => {
  try {
    const policies = await Policy.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
