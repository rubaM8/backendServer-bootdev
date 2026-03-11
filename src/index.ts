import express from "express";
import { Request, Response, NextFunction } from "express";
import { middlewareLogResponses, middlewareMetricsInc } from "./api/middlewares.js";
import { config } from './config.js';
import { BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError } from './errors.js';
import { createUserHandler, loginUserHandler, updateUserHandler, loginToRefreshTokenHandler, revokeTokenHandler} from "./api/users.js";
import { resetUsersHandler } from "./api/admin.js";
import { createChirpHandler, getAllChirpsHandler, getAChirpHandler, deleteChirpsHandler } from "./api/chirps.js";
import { polkaWebhookHandler } from "./api/webhooks.js";


const app = express();
const PORT = 8080;


const handlerReadiness = async(req:Request, res:Response, next:NextFunction): Promise<void>=>{
try{
res.send("OK");
}catch(err){
next(err)
}
}

function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
    if (err instanceof BadRequestError) {
        return res.status(400).json({ error: err.message });
    } else if (err instanceof UnauthorizedError) {
        return res.status(401).json({ error: err.message });
    } else if (err instanceof ForbiddenError) {
        return res.status(403).json({ error: err.message });
    } else if (err instanceof NotFoundError) {
        return res.status(404).json({ error: err.message });
    } else {
        return res.status(500).send("Internal Server Error");
    }
};


app.use(express.json());
app.use(middlewareLogResponses);
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", (req: Request, res: Response) => {
    res.send(`
<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
  </body>
</html>
`);
});
/*
app.post("/admin/reset", (req: Request, res: Response) => {
    config.api.fileServerHits = 0;
    res.status(200).send("OK");
});

app.post("/api/validate_chirp", async(req: Request, res: Response, next:NextFunction) => {
try{
type parameters = {
        body: string;
    };

    const params: parameters = req.body;
    if (params.body.length > 140) {
       // return res.status(400).json({ error: "Chirp is too long" });
        throw new BadRequestError("Chirp is too long. Max length is 140");
    }
   const arr:string[]=params.body.split(" ");
for(let i=0;i<arr.length;i++){

  if (arr[i].toLowerCase()==="kerfuffle" || arr[i].toLowerCase()==="sharbert" || arr[i].toLowerCase()==="fornax") {
       arr[i]="****";
    }

}
    res.status(200).json({ "cleanedBody": arr.join(" ") });
}catch(err){
next(err);
}

});
*/

app.post("/api/chirps", createChirpHandler)
app.post("/api/users", createUserHandler);
app.post("/admin/reset", resetUsersHandler);
app.get("/api/chirps", getAllChirpsHandler);
app.get("/api/chirps/:chirpId",getAChirpHandler);
app.post("/api/login", loginUserHandler);
app.post("/api/refresh", loginToRefreshTokenHandler);
app.post("/api/revoke", revokeTokenHandler);
app.put("/api/users", updateUserHandler);
app.delete("/api/chirps/:chirpId", deleteChirpsHandler);
app.post("/api/polka/webhooks", polkaWebhookHandler);


app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

