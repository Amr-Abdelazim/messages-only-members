const UserDB = require('../models/UsersDB');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const CustomError = require('../CustomError');


async function handleSignup(req, res, next) {
    try {
        const user = req.body;
        if (!user)
            return res.status(400).json({ error: "no data provided" });
        if (user.role)
            delete user.role;
        if (user.member_secret) {
            if (process.env.MEMBER_SECRET !== user.member_secret)
                return res.status(403).json({ error: "member secret not correct" });
            user.role = 'member';
        }
        if (user.admin_secret) {
            if (process.env.ADMIN_SECRET !== user.admin_secret)
                return res.status(403).json({ error: "admin secret not correct" });
            user.role = 'admin';
        }

        try {
            user.password_hash = await bcrypt.hash(user.password, 10);
            delete user.password;
            const newUser = await UserDB.addUser(user);
            res.json({ message: "user added successfully!", user: newUser });
        }
        catch (err) {
            next(err);
        }

    } catch (err) {
        next(err);
    }
}

async function handleLogin(req, res, next) {
    try {
        const user = await UserDB.getUserByEmail(req.body.email);
        if (!user) {
            return res.status(401).json({ error: "Email or password incorrect" });
        }
        const match = await bcrypt.compare(req.body.password, user.password_hash);
        if (!match) {
            return res.status(401).json({ error: "Email or password incorrect" });
        }
        delete user.password_hash;
        if (req.body.member_secret) {
            if (process.env.MEMBER_SECRET !== req.body.member_secret)
                return res.status(403).json({ error: "member secret not correct" });
            user.role = 'member';
            UserDB.changeUserRole(user.id, 'member');
        }
        if (req.body.admin_secret) {
            if (process.env.ADMIN_SECRET !== req.body.admin_secret)
                return res.status(403).json({ error: "admin secret not correct" });
            user.role = 'admin';
            UserDB.changeUserRole(user.id, 'admin');
        }

        // handle jwt
        const access_token = jwt.sign(
            {
                user_id: user.id
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: '15m' }
        );// 30s just for testing

        const refresh_token = uuidv4();


        const expires_at = new Date(Date.now() + 60 * 60 * 60 * 1000);
        const token_uuid = uuidv4();
        const hashed_refresh_token = await bcrypt.hash(refresh_token, 10);
        const user_id = user.id;
        await UserDB.addRefreshToken({ user_id, token_uuid, hashed_refresh_token, expires_at });
        const uuid_refresh_token = token_uuid + "." + refresh_token;
        res.cookie(
            'refresh_token',
            uuid_refresh_token,
            {
                httpOnly: true,
                secure: false,
                sameSite: 'strict',
                maxAge: 60 * 60 * 60 * 1000,
                path: "/api/refresh",
            }
        );

        return res.json({ access_token, refresh_token: uuid_refresh_token, user });
    } catch (err) {
        next(err);
    }
}

async function handleRefresh(req, res, next) {
    try {

        let refresh_token = req.headers['authorization']?.split(' ')[1];
        if (!refresh_token)
            refresh_token = req.cookies.refresh_token;
        if (!refresh_token)
            return res.status(401).json({ error: "No refresh token provided" });
        const [token_uuid, secret] = refresh_token.split('.');
        if (!token_uuid || !secret)
            return res.status(400).json({ error: "Invalid refresh token format" });

        const stored_token = await UserDB.getHashedRefreshToken(token_uuid);
        const stored_secret = stored_token.hashed_refresh_token;
        if (!stored_secret)
            return res.status(403).json("Refresh token is invalid or revoked");

        if (new Date() > stored_token.expires_at) {
            return res.status(403).json("Refresh token expired");
        }

        const match = await bcrypt.compare(secret, stored_secret);
        if (!match)
            return res.status(403).json("Refresh token is invalid or revoked");
        const user_id = stored_token.user_id;
        const access_token = jwt.sign(
            {
                user_id
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: '15m'
            }
        );
        const user = await UserDB.getUserById(user_id, false);
        console.log("refresh", token_uuid, user);
        return res.json({ access_token, user });
    }
    catch (err) {
        next(err);
    }
}
async function handleLogout(req, res, next) {
    if (!req.body.user_id)
        return next(new CustomError("user_id required", 400));
    await UserDB.deleteUserToken(req.body.user_id);
    return res.json({ message: "logedout successfully" });
}

module.exports = {
    handleSignup,
    handleLogin,
    handleRefresh,
    handleLogout
}