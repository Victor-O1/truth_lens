// routes/claims.js
import express from "express";
import { supabase } from "../server.js";
import { isAuthenticated } from "../middleware/isAuthenticated.js";
const router = express.Router();

// ---------------- ADD CLAIM ----------------
// router.post("/add_claim", isAuthenticated, async (req, res) => {
//     try {
//         const { platform_name, claim_description, reliability, severity, category } = req.body;
//         // Get platform_id from platform_name
//         const { data: platformData, error: platformError } = await supabase
//             .from("platform")
//             .select("platform_id")
//             .eq("platform_name", platform_name)
//             .single();

//         if (platformError) throw platformError;
//         const { platform_id } = platformData;
//         // Get user_id from req.user (set by isAuthenticated middleware)
//         const { user_id } = req.user;

//         // Insert claim
//         const { data: claim, error } = await supabase
//             .from("claim")
//             .insert([
//                 {
//                     user_id,
//                     platform_id,
//                     claim_description,
//                     reliability,
//                     severity,
//                     category
//                 }
//             ])
//             .select()
//             .single();

//         if (error) throw error;

//         // ---------- AUTO CONVERT CLAIM → CRISIS ----------
//         if (severity >= 7 && reliability >= 7) {
//             const { error: crisisError } = await supabase
//                 .from("crisis")
//                 .insert([{ claim_id: claim.claim_id }]);

//             if (crisisError) {
//                 console.log("Crisis insert failed:", crisisError.message);
//             }
//         }

//         res.status(201).json({ message: "Claim added successfully", claim });
//     } catch (err) {
//         res.status(500).json({ message: err.message });
//     }
// });

router.post("/add_claim", isAuthenticated, async (req, res) => {
    try {
        const { platform_id, claim_description, reliability, severity } = req.body;

        if (!platform_id || !claim_description || reliability == null || severity == null) {
            return res.status(400).json({ message: "Missing required fields." });
        }

        // Get user_id from req.user
        const { user_id } = req.user;

        // Auto-determine category
        const category =
            severity >= 7 && reliability >= 7 ? "crisis" : "misinformation";

        // Insert claim
        const { data: claim, error } = await supabase
            .from("claim")
            .insert([
                {
                    user_id,
                    platform_id,
                    claim_description,
                    reliability,
                    severity,
                    category
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Auto escalate if severe & reliable
        if (severity >= 7 && reliability >= 7) {
            await supabase.from("crisis").insert([{ claim_id: claim.claim_id }]);
        }

        return res.status(201).json({
            message: "✅ Claim submitted successfully",
            claim
        });

    } catch (err) {
        console.error("Add Claim Error:", err);
        return res.status(500).json({ message: "Server error submitting claim." });
    }
});


// ---------------- GET CLAIMS BY USER ----------------
router.get("/get_claim_by_user", isAuthenticated, async (req, res) => {
    try {
        const { user_id } = req.user; // ✅ Extract from token

        const { data, error } = await supabase
            .from("claim")
            .select(`
        claim_id,
        claim_description,
        severity,
        reliability,
        category,
        date
      `)
            .eq("user_id", user_id)
            .order("date", { ascending: false });

        if (error) throw error;

        res.json(data || []);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ---------------- GET CLAIMS BY LOCATION ----------------
// router.get("/get_claim_by_location/:location", async (req, res) => {
//     try {
//         const { location } = req.params;

//         // Join claims with users to match location
//         const { data, error } = await supabase
//             .from("claim")
//             .select(`
//         claim_id,
//         claim_description,
//         reliability,
//         severity,
//         category,
//         date,
//         user:user_id(name, location)
//       `)
//             .eq("user.location", location);

//         if (error) throw error;

//         res.json(data);
//     } catch (err) {
//         res.status(500).json({ message: err.message });
//     }
// });
router.get("/get_claim_by_location/:location", async (req, res) => {
    try {
        const { location } = req.params;

        const { data, error } = await supabase
            .from("claim")
            .select(`
        claim_id,
        claim_description,
        reliability,
        severity,
        category,
        date,
        users!inner(user_id, name, location)
      `)
            .eq("users.location", location); // ✅ filter on users table

        if (error) throw error;

        // normalize output shape for frontend
        const formatted = data.map((row) => ({
            claim_id: row.claim_id,
            claim_description: row.claim_description,
            severity: row.severity,
            reliability: row.reliability,
            category: row.category,
            date: row.date,
            user: row.users   // rename users → user
        }));

        res.json(formatted);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get("/get_all_claims", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("claim")
            .select(`
        claim_id,
        claim_description,
        reliability,
        severity,
        category,
        date,
        user:user_id (
          user_id,
          name,
          location
        )
      `)
            .order("date", { ascending: false });

        if (error) throw error;

        res.json(data || []);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ---------------- ANALYZE CLAIM ----------------

import axios from "axios";
router.post("/analyze", async (req, res) => {
    try {
        const { claim_description } = req.body;

        if (!claim_description) {
            return res.status(400).json({ message: "claim_description is required" });
        }

        console.log("🔍 Analyzing claim:", claim_description);

        // Call Python AI Agent
        const aiResponse = await axios.post("http://127.0.0.1:8000/ask_sure", {
            question: claim_description
        });

        console.log("🤖 AI Response:", aiResponse.data);

        const { severity, relevance, justification, sources } = aiResponse.data;

        // Send severity & reliability to frontend UI
        // reliability = relevance in your system
        return res.json({
            severity,
            reliability: relevance,   // rename for UI
            justification,
            sources
        });

    } catch (err) {
        console.error("❌ /analyze error:", err.response?.data || err.message);
        return res.status(500).json({ message: "AI evaluation failed" });
    }
});

export default router;
