import jwt from "jsonwebtoken";

export const isAuthenticated = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1]; // EXPECTS: "Bearer <token>"

        if (!token) {
            return res.status(401).json({ message: "No token provided" });
        }
        console.log("TOKEN EXTRACTED FROM REQUEST", token)
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("DECODED TOKEN DATA", decoded)
        req.user = decoded; // Attach user data to request object

        next();
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};
