import { Request } from "express";
import argon2 from 'argon2';
import jwt, { JwtPayload } from "jsonwebtoken";
import crypto from "crypto";
import {UnauthorizedError} from "./errors.js"

export function makeRefreshToken(): string {
    return crypto.randomBytes(32).toString("hex");
}


export function getBearerToken(req: Request): string {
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

export async function hashPassword(password: string): Promise<string> {
    return await argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return await argon2.verify(hash, password);
}


export function makeJWT(userID: string, expiresIn: number, secret: string): string {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + expiresIn;

    const payload: Pick<JwtPayload, "iss" | "sub" | "iat" | "exp"> = {
        iss: "chirpy",
        sub: userID,
        iat,
        exp,
    };

    return jwt.sign(payload, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
    try {
        const decoded= jwt.verify(tokenString, secret) as JwtPayload;

if(decoded.sub === undefined)
throw new UnauthorizedError("no valid token available");

        return decoded.sub;
    } catch (error) {
        throw new UnauthorizedError("Invalid token or token has expired");
    }
}


export function getAPIKey(req: Request): string {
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

