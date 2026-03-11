import { reset } from "../db/queries/users.js";
import { Request, Response } from "express";
import { config } from "../config.js";

export const resetUsersHandler = async (req: Request, res: Response) => {
  if (config.api.platform !== "dev") {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    await reset();
   config.api.fileServerHits = 0;
    return res.status(200).send("OK");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
