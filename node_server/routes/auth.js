// routes/auth.js
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { supabase } from "../server.js";

const router = express.Router();

// ---------------- SIGNUP ----------------
router.post("/signup", async (req, res) => {
    try {
        const { name, email, password, age, sex, location } = req.body;

        // Check if user already exists
        const { data: existingUser } = await supabase
            .from("users")
            .select("*")
            .eq("email", email)
            .single();

        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const { data, error } = await supabase
            .from("users")
            .insert([
                { name, email, password: hashedPassword, age, sex, location }
            ])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: "Signup successful", user_id: data.user_id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------------- LOGIN ---------------- (takes in the detail and returns JWT token that is stored on client side. There is a middleware called isAuthenticated that can decode this token to get the user details from it. So whenever frontend sends a request to a protected route, it sends the token with that request in the headers. The middleware decodes the token to get user details and attaches it to req.user object that can then be further used by the protected API)
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const { data: user } = await supabase
            .from("users")
            .select("*")
            .eq("email", email)
            .single();

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect password" });
        }

        // Create JWT Token
        const token = jwt.sign(
            { user_id: user.user_id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({ message: "Login successful", token, user_id: user.user_id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ---------------- GET ALL USERS ----------------
router.get("/get_all_users", async (req, res) => {
    try {
        const { data, error } = await supabase.from("users").select("user_id, name, email, age, sex, location");

        if (error) throw error;

        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ---------------- GET CURRENT USER ----------------
import { isAuthenticated } from "../middleware/isAuthenticated.js";

router.get("/get_user", isAuthenticated, async (req, res) => {
    try {
        const user_id = req.user.user_id;

        const { data, error } = await supabase
            .from("users")
            .select("user_id, name, email, age, sex, location")
            .eq("user_id", user_id)
            .single();

        if (error) throw error;

        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});



export default router;
