import { describe, it, expect, beforeAll } from "vitest";
import { makeJWT, validateJWT, hashPassword, checkPasswordHash } from "./auth";
describe("Password Hashing", () => {
    const password1 = "correctPassword123!";
    const password2 = "anotherPassword456!";
    let hash1;
    let hash2;
    beforeAll(async () => {
        hash1 = await hashPassword(password1);
        hash2 = await hashPassword(password2);
    });
    it("should return true for the correct password1", async () => {
        const result = await checkPasswordHash(password1, hash1);
        expect(result).toBe(true);
    });
    it("should return true for the correct password2", async () => {
        const result = await checkPasswordHash(password2, hash2);
        expect(result).toBe(true);
    });
});
describe("JWT Functions", () => {
    const secret = "2f78358bd0bad63c9d4672599a219b66";
    const userID = "abc123"; // A sample user ID for testing
    const expiresIn = 60; // Token expiry time in seconds
    let token;
    beforeAll(() => {
        token = makeJWT(userID, expiresIn, secret);
    });
    it("should create a valid JWT", () => {
        expect(token).toBeDefined();
        expect(token.split('.')).toHaveLength(3); // JWT structure is "header.payload.signature"
    });
    it("should validate a JWT and return the user ID", () => {
        const decodedID = validateJWT(token, secret);
        expect(decodedID).toBe(userID); // Check if decoded ID matches the original userID
    });
    it("should throw an error for an invalid token", () => {
        expect(() => validateJWT("invalid.token.here", secret)).toThrow("Invalid token or token has expired");
    });
    it("should throw an error for an expired token", () => {
        const expiredToken = makeJWT(userID, -1, secret); // Create a token that has already expired
        expect(() => validateJWT(expiredToken, secret)).toThrow("Invalid token or token has expired");
    });
    it("should throw an error for a token signed with the wrong secret", () => {
        const wrongSecret = "wrong_secret_key";
        expect(() => validateJWT(token, wrongSecret)).toThrow("Invalid token or token has expired");
    });
});
