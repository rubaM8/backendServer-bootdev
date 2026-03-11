import { db } from "../db/index.js";
import { chirps } from "../db/schema.js";
import { BadRequestError, NotFoundError } from '../errors.js';
import { getAllChirps, getAChirp } from "../db/queries/chirps.js";
import { validateJWT, getBearerToken } from "../auth.js";
import { config } from "../config.js";
export const createChirpHandler = async (req, res, next) => {
    try {
        const token = getBearerToken(req);
        const userId = validateJWT(token, config.jwtSecret);
        const params = {
            body: req.body.body,
        };
        if (!params.body) {
            throw new BadRequestError("Chirp is required");
        }
        if (params.body.length > 140) {
            throw new BadRequestError("Chirp is too long. Max length is 140");
        }
        const arr = params.body.split(" ");
        for (let i = 0; i < arr.length; i++) {
            if (arr[i].toLowerCase() === "kerfuffle" || arr[i].toLowerCase() === "sharbert" || arr[i].toLowerCase() === "fornax") {
                arr[i] = "****";
            }
        }
        const chirp = {
            body: arr.join(" "),
            userId: userId,
        };
        const [insertedChirp] = await db.insert(chirps).values(chirp).returning();
        res.status(201).json(insertedChirp);
    }
    catch (err) {
        next(err);
    }
};
/*
export const getAllChirpsHandler= async(req: Request, res: Response, next:NextFunction) => {
try{
const allChirps:NewChirp[] = await getAllChirps();
res.status(200).json(allChirps);
}catch(err){
next(err);
}
}
*/
export const getAllChirpsHandler = async (req, res, next) => {
    try {
        let authorId;
        const authorIdQuery = req.query.authorId;
        if (typeof authorIdQuery === "string") {
            authorId = authorIdQuery;
        }
        const allChirps = await getAllChirps(authorId);
        const sort = req.query.sort === "desc" ? "desc" : "asc";
        const sortedChirps = [...allChirps].sort((a, b) => {
            const dateA = a.createdAt;
            const dateB = b.createdAt;
            return sort === "asc" ? dateA.getTime() - dateB.getTime() : dateB.getTime() - dateA.getTime();
        });
        res.status(200).json(sortedChirps);
    }
    catch (err) {
        next(err);
    }
};
export const getAChirpHandler = async (req, res, next) => {
    try {
        const { chirpId } = req.params;
        if (typeof chirpId !== "string") {
            throw new Error("chirpId must be a string");
        }
        const chirpy = await getAChirp(chirpId);
        if (!chirpy)
            throw new NotFoundError("");
        res.status(200).json(chirpy);
    }
    catch (err) {
        next(err);
    }
};
import { envOrThrow } from "../config.js";
import { eq } from "drizzle-orm";
export const deleteChirpsHandler = async (req, res, next) => {
    let userID;
    const chirpId = req.params.chirpId;
    if (typeof chirpId !== "string") {
        return res.status(400).json({ message: "Invalid chirp ID" });
    }
    try {
        const token = getBearerToken(req);
        userID = validateJWT(token, envOrThrow("JWT_SECRET"));
    }
    catch (error) {
        return res.status(401).json({ message: "Unauthorized - Token is malformed or missing" });
    }
    try {
        const [chirp] = await db.select().from(chirps).where(eq(chirps.id, chirpId));
        if (!chirp) {
            return res.status(404).json({ message: "Chirp not found" });
        }
        if (chirp.userId !== userID) {
            return res.status(403).json({ message: "Forbidden - You are not the author of this chirp" });
        }
        await db.delete(chirps).where(eq(chirps.id, chirpId));
        return res.status(204).send();
    }
    catch (error) {
        console.error("Error deleting chirp:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
