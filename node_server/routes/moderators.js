// routes/moderators.js
import express from "express";
import { supabase } from "../server.js";
import crypto from "crypto";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

const router = express.Router();


// ---- Helper: Get moderator record for the requester ----
async function getRequesterModeratorRecord(mod_id) {
    const { data } = await supabase
        .from("moderators")
        .select("*")
        .eq("mod_id", mod_id)
        .single();
    // console.log("Requester moderator record:", data);
    return data;
}

// ---- Only moderators can appoint moderators ----
async function requireModerator(req, res, next) {
    const { mod_id } = req.body;
    // console.log(req.user)
    // console.log("Candidate name:", req.user.user_id, "Requester user_id:", mod_id);
    const requester = await getRequesterModeratorRecord(mod_id);

    if (!requester) {
        return res.status(403).json({ message: "Access denied. You are not a moderator." });
    }

    // Attach requester moderator object to request for use later
    req.requesterModerator = requester;
    next();
}


// ---- ADD NEW MODERATOR ----
router.post("/add_moderator", isAuthenticated, requireModerator, async (req, res) => {
    try {
        const { role_level = "junior", bio } = req.body;
        const user_id = req.body.user_id;
        console.log("Promote user_id:", user_id);
        // 1. Validate target user exists
        const { data: user } = await supabase
            .from("users")
            .select("user_id, name, email")
            .eq("user_id", user_id)
            .single();

        console.log("Target user to be promoted:", user);
        if (!user) {
            return res.status(404).json({ message: "User does not exist" });
        }

        // 2. Check if user is already a moderator
        const { data: existingModerator } = await supabase
            .from("moderators")
            .select("*")
            .eq("user_id", user_id)
            .single();

        if (existingModerator) {
            return res.status(400).json({ message: "User is already a moderator" });
        }

        // 3. Get the mod_id of the requester to use as appointed_by
        const appointed_by = req.requesterModerator.mod_id;

        // 4. Generate a unique moderator token (optional use)
        const mod_token = crypto.randomUUID();

        // 5. Insert new moderator record
        const { error } = await supabase
            .from("moderators")
            .insert([
                {
                    user_id,
                    appointed_by,
                    mod_token,
                    role_level,
                    bio,
                    trust_score: 50, // start with neutral trust
                    verified: false,
                    permissions: {
                        can_edit_claims: true,
                        can_verify: role_level !== "junior",
                        can_promote: role_level === "head"
                    }
                }
            ]);

        if (error) throw error;

        res.json({
            message: `✅ ${user.name} has been promoted to ${role_level} moderator.`,
            appointed_by,
            mod_token
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});



// ---------------- MODERATOR UPDATES CLAIM ----------------
router.post("/post_moderator_updates_claim", async (req, res) => {
    try {
        const { mod_token, claim_id, new_severity, new_reliability } = req.body;

        // Verify moderator token
        const { data: moderator, error: modError } = await supabase
            .from("moderators")
            .select("*")
            .eq("mod_token", mod_token)
            .single();

        if (modError || !moderator) {
            return res.status(403).json({ message: "Invalid moderator token" });
        }

        // Update claim info
        const updates = {};
        if (new_severity !== undefined) updates.severity = new_severity;
        if (new_reliability !== undefined) updates.reliability = new_reliability;

        const { data: updatedClaim, error: claimUpdateError } = await supabase
            .from("claim")
            .update(updates)
            .eq("claim_id", claim_id)
            .select()
            .single();

        if (claimUpdateError) throw claimUpdateError;

        // ----------- CHECK IF CLAIM SHOULD BE CRISIS NOW -------------
        if (
            updatedClaim.severity >= 7 &&
            updatedClaim.reliability >= 7
        ) {
            // Check if already in crisis table
            const { data: existingCrisis } = await supabase
                .from("crisis")
                .select("*")
                .eq("claim_id", claim_id)
                .single();

            // If not present → insert
            if (!existingCrisis) {
                await supabase.from("crisis").insert([{ claim_id }]);
            }
        }

        res.json({
            message: "Claim updated successfully by moderator",
            updatedClaim
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
