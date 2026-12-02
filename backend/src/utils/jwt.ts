import { env } from "@/config/env.js";
import jwt, { type SignOptions } from "jsonwebtoken";

const accessTokenOptions: SignOptions = {
  expiresIn: env.JWT_ACCESS_EXPIRE as Exclude<
    SignOptions["expiresIn"],
    undefined
  >,
};

export const generateAccessToken = (payload: object) => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, accessTokenOptions);
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
};
