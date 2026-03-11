import { Request, Response } from "express";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import  {envOrThrow} from "../config.js";
import { getAPIKey } from "../auth.js";

export const polkaWebhookHandler = async (req: Request, res: Response) => {
    const { event, data } = req.body;
    if (event !== "user.upgraded") {
        return res.status(204).send();
    }

    const { userId } = data;
    const expectedApiKey = envOrThrow("POLKA_KEY");
   
    try {
        const apiKey = getAPIKey(req);
         if (apiKey !== expectedApiKey) {
            return res.status(401).json({ message: "Unauthorized - Invalid API key" });
        }
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized - API key missing" });
    }
    

    try {
        const [result] = await db.update(users)
            .set({ isChirpyRed: true })
            .where(eq(users.id, userId))
            .returning();

        if (!result) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(204).send();
    } catch (error) {
        console.error("Error processing webhook:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

