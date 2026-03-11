import { hashPassword, checkPasswordHash, makeJWT, getBearerToken, validateJWT, makeRefreshToken } from '../auth.js';
import { createUser, getUser } from "../db/queries/users.js";
import { Request, Response } from "express";
import { config } from "../config.js";

export const createUserHandler = async (req: Request, res: Response) => {
  try {
     const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    const hashedPassword = await hashPassword(password);
    const user = await createUser({ email, hashedPassword });

    return res.status(201).json({
      id: user.id,
      email: user.email,
      isChirpyRed: user.isChirpyRed,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

/*
export const loginUserHandler = async (req: Request, res: Response) => {
    const { email, password, expiresInSeconds } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const user = await getUser(email); // Adjust according to your ORM

        if (!user || !user.hashedPassword) {
            return res.status(401).json({ message: "incorrect email or password" });
        }

        const passwordsMatch = await checkPasswordHash(password, user.hashedPassword);

        if (!passwordsMatch) {
            return res.status(401).json({ message: "incorrect email or password" });
        }

        const maxExpiresIn = 60 * 60;
        const expiresIn = Math.min(expiresInSeconds ? Math.max(expiresInSeconds, 0) : 3600, maxExpiresIn);


        const token = makeJWT(user.id, expiresIn, config.jwtSecret);


        const userResponse = {
            id: user.id,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            email: user.email,
            isChirpyRed: user.isChirpyRed,
            token
        };

        res.status(200).json(userResponse);
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

*/

import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { refreshTokens, users } from "../db/schema.js";

export const loginUserHandler = async (req: Request, res: Response) => {
    const { email, password, expiresInSeconds } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {

        const user = await getUser(email); // Adjust according to your ORM

        if (!user || !user.hashedPassword) {
            return res.status(401).json({ message: "incorrect email or password" });
        }

        const passwordsMatch = await checkPasswordHash(password, user.hashedPassword);

        if (!passwordsMatch) {
            return res.status(401).json({ message: "incorrect email or password" });
        }
        const accessToken = makeJWT(user.id, 3600, config.jwtSecret);
        const refreshToken = makeRefreshToken();
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 60);

    await db.insert(refreshTokens).values({
            token: refreshToken,
            userId: user.id,
            expiresAt: expiresAt,
            revokedAt: null,
        });

res.status(200).json({
            id: user.id,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            email: user.email,
            token: accessToken,
            isChirpyRed: user.isChirpyRed,
            refreshToken,
        });


    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const loginToRefreshTokenHandler = async (req:Request, res:Response) => {

    try {
        const token = getBearerToken(req);
        const [refreshTokenRecord] = await db.select().from(refreshTokens).where(eq(refreshTokens.token, token));

        if (!refreshTokenRecord ||
            refreshTokenRecord.revokedAt !== null ||
            refreshTokenRecord.expiresAt < new Date()) {
            return res.status(401).json({ message: "Invalid or expired refresh token" });
        }

        const accessToken = makeJWT(refreshTokenRecord.userId, 3600, config.jwtSecret);

        res.status(200).json({ token: accessToken });
    } catch (error) {
        console.error("Error refreshing token:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


 export const revokeTokenHandler = async (req:Request, res:Response) => {

    try {
        const token = getBearerToken(req);
        const result = await db.update(refreshTokens).set({
            revokedAt: new Date(),
            updatedAt: new Date()
        }).where(eq(refreshTokens.token, token)).returning();

        if (result.length === 0) {
            return res.status(404).json({ message: "Token not found" });
        }

        res.status(204).send();
    } catch (error) {
        console.error("Error revoking token:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}


import { envOrThrow } from "../config.js"

export const updateUserHandler = async (req: Request, res: Response) => {
    let userID: string;
    try {
     const token = getBearerToken(req);
        userID = validateJWT(token, envOrThrow("JWT_SECRET"));
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized - Token is malformed or missing" });
    }

    const { email, password } = req.body;

    if (!email && !password) {
        return res.status(400).json({ message: "Email or Password must be provided" });
    }

    try {
        const updates: { email?: string; password?: string } = {};

        if (email) {
            updates.email = email;
        }

        if (password) {
            updates.password = await hashPassword(password);
        }

        const result = await db.update(users).set(updates).where(eq(users.id, userID)).returning();

        if (result.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const { hashedPassword: _, ...user } = result[0];
        res.status(200).json(user);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

