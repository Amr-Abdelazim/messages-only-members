const jwt = require("jsonwebtoken");
const UserDB = require('../models/UsersDB');

async function verificationReadMessage(req, res, next) {
    try {
        const authHeader = req.headers['authorization'];
        // console.log(req.headers);
        // Check if header exists and has Bearer token
        if (authHeader === undefined || !authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const access_token = authHeader.split(' ')[1];
        console.log(access_token);
        // Verify token
        const payload = jwt.verify(access_token, process.env.ACCESS_TOKEN_SECRET);
        if (!payload || !payload.user_id) {
            return res.status(401).json({ error: "Invalid token payload" });
        }

        // Get user
        const user = await UserDB.getUserById(payload.user_id, true);
        if (!user) {
            return res.status(401).json({ error: "User not found" });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error("Token verification error:", err);

        if (err instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ error: "Invalid token" });
        }
        if (err instanceof jwt.TokenExpiredError) {
            return res.status(401).json({ error: "Token expired" });
        }

        return res.status(500).json({ error: "Internal server error during authentication" });
    }
}

module.exports = { verificationReadMessage };