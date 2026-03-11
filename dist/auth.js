import argon2 from 'argon2';
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { UnauthorizedError } from "./errors.js";
export function makeRefreshToken() {
    return crypto.randomBytes(32).toString("hex");
}
export function getBearerToken(req) {
    const authorizationHeader = req.get("Authorization");
    if (!authorizationHeader) {
        throw new Error("Authorization header not found");
    }
    const token = authorizationHeader.replace(/^Bearer\s+/, "").trim();
    if (!token) {
        throw new Error("Token not found");
    }
    return token;
}
export async function hashPassword(password) {
    return await argon2.hash(password);
}
export async function checkPasswordHash(password, hash) {
    return await argon2.verify(hash, password);
}
export function makeJWT(userID, expiresIn, secret) {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + expiresIn;
    const payload = {
        iss: "chirpy",
        sub: userID,
        iat,
        exp,
    };
    return jwt.sign(payload, secret);
}
export function validateJWT(tokenString, secret) {
    try {
        const decoded = jwt.verify(tokenString, secret);
        if (decoded.sub === undefined)
            throw new UnauthorizedError("no valid token available");
        return decoded.sub;
    }
    catch (error) {
        throw new UnauthorizedError("Invalid token or token has expired");
    }
}
export function getAPIKey(req) {
    const authorizationHeader = req.get("Authorization");
    if (!authorizationHeader) {
        throw new UnauthorizedError("Authorization header not found");
    }
    const apiKey = authorizationHeader.replace(/^ApiKey\s+/, "").trim();
    if (!apiKey) {
        throw new UnauthorizedError("API key not found");
    }
    return apiKey;
}
