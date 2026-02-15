import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

export const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

import authRoutes from "./routes/auth.js";
import claimRoutes from "./routes/claims.js";
import crisisRoutes from "./routes/crisis.js";
import modRoutes from "./routes/moderators.js";
import platformRoutes from "./routes/platform.js";
import newsRouter from "./routes/news.js";
app.use("/auth", authRoutes);
app.use("/claims", claimRoutes);
app.use("/crisis", crisisRoutes);
app.use("/moderator", modRoutes);
app.use("/platform", platformRoutes);
app.use("/api/news", newsRouter);


app.get("/", (req, res) => {
    res.json({ "message": "Bharat Truth Lens API is running" });
});

app.listen(process.env.PORT, () => console.log(`Server running on ${process.env.PORT}`));