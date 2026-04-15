import jwt from "jsonwebtoken";

const SECRET = process.env["SESSION_SECRET"] ?? "otaku-admin-secret-2025";

export type TokenPayload = {
  userId: number;
  username: string;
  role: "admin" | "manager";
};

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "8h" });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, SECRET) as TokenPayload;
}
