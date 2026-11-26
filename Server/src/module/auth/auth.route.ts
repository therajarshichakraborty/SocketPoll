import { Router } from "express";
import { authenticate } from "../../common/middleware/auth.middleware";
import { rateLimit } from "../../common/middleware/rate-limit.middleware";
import { registerController, loginController, getMeController } from "./auth.controller";

const router = Router();

// Brute-force protection on credential endpoints.
const credentialLimiter = rateLimit({ windowMs: 15 * 60_000, max: 20 });

router.post("/register", credentialLimiter, registerController);
router.post("/login", credentialLimiter, loginController);
router.get("/me", authenticate, getMeController);

export default router;
