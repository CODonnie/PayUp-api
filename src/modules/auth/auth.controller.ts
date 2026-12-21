import type { RequestHandler } from "express";

import { registerUser } from "../users/users.service.js";
import { loginUser } from "./auth.service.js";

export const registerController: RequestHandler = async (
    req,
    res,
) => {
    const user = await registerUser(req.body);

    res.status(201).json({
        message: "Account created successfully",
        data: {
            user,
        },
    });
};

export const loginController: RequestHandler = async (req, res) => {
    const result = await loginUser(req.body);

    res.status(200).json({
        message: "Login successful",
        data: result,
    });
};