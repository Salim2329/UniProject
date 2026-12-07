import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";

export const authLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.authRateLimitMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { message: "Trop de tentatives. Réessayez dans quelques minutes." },
  });
