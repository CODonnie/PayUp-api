import { Router } from "express";

import {
    registerController,
    loginController,
} from "./auth.controller.js";

import { loginSchema } from "./auth.validation.js";
import { registerSchema } from "../users/users.validation.js";
import { validateBody } from "../../middleware/validate-request.middleware.js";

const authRouter = Router();

authRouter.post(
    "/register",
    validateBody(registerSchema),
    registerController,
);

authRouter.post(
    "/login",
    validateBody(loginSchema),
    loginController,
);

export default authRouter;