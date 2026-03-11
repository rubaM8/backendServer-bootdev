import { config } from '../config.js';
export function middlewareMetricsInc(req, res, next) {
    config.api.fileServerHits += 1;
    next();
}
export const middlewareLogResponses = (req, res, next) => {
    res.on("finish", () => {
        if (res.statusCode !== 200) {
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`);
        }
    });
    next();
};
