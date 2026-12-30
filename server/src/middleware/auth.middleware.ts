import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../modules/auth/token.service";

export const authenticateUser = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access token not found"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = verifyAccessToken(token);

        if (
            typeof decoded !== "object" ||
            decoded === null ||
            !("userId" in decoded)
        ) {
            return res.status(401).json({
                message: "Invalid access token"
            });
        }

        (req as any).user = {
            userId: Number(decoded.userId)
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token"
        });
    }
};