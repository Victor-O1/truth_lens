// routes/platform.js
import express from "express";
import { supabase } from "../server.js";

const router = express.Router();

router.get("/get_all_platforms", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("platform")
            .select("*");

        if (error) throw error;

        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
