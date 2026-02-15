// routes/crisis.js
import express from "express";
import { supabase } from "../server.js";

const router = express.Router();

// ---------------- GET ALL CRISIS ----------------
router.get("/get_crisis", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("crisis")
            .select(`
        crisis_id,
        claim:claim_id (
          claim_description,
          reliability,
          severity,
          category,
          date,
          user:user_id (name, location),
          platform:platform_id (platform_name)
        ),
        sources:source_id (*),
        alerts:alert_id (*)
      `);

        if (error) throw error;
        res.json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------------- GET SOURCES BY CLAIM ----------------
router.get("/get_sources_by_claim/:claim_id", async (req, res) => {
    try {
        const { claim_id } = req.params;

        const { data, error } = await supabase
            .from("sources")
            .select("*")
            .eq("claim_id", claim_id);

        if (error) throw error;
        res.json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------------- GET ALERTS BY CRISIS ----------------
router.get("/get_alerts_by_crisis/:crisis_id", async (req, res) => {
    try {
        const { crisis_id } = req.params;

        // First find alert_id in crisis
        const { data: crisisRow, error: crisisError } = await supabase
            .from("crisis")
            .select("alert_id")
            .eq("crisis_id", crisis_id)
            .single();

        if (crisisError) throw crisisError;

        if (!crisisRow.alert_id) {
            return res.json({ message: "No alerts linked to this crisis yet." });
        }

        // Get alert details
        const { data, error } = await supabase
            .from("alerts")
            .select("*")
            .eq("alert_id", crisisRow.alert_id)
            .single();

        if (error) throw error;
        res.json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------------- GET PLATFORM BY CRISIS ----------------
router.get("/get_platform_by_crisis/:crisis_id", async (req, res) => {
    try {
        const { crisis_id } = req.params;

        // Join crisis -> claim -> platform
        const { data, error } = await supabase
            .from("crisis")
            .select(`
        crisis_id,
        claim:claim_id (
          platform:platform_id (platform_name)
        )
      `)
            .eq("crisis_id", crisis_id)
            .single();

        if (error) throw error;

        res.json(data.claim.platform);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
