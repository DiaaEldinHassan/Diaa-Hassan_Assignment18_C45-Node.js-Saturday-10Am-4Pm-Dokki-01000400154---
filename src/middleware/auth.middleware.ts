import type { NextFunction, Request, Response } from "express";
import { Role, verifyToken } from "../common";

export const authMiddleware =(aud: Role[] =[Role.USER,Role.ADMIN,Role.SUPER_ADMIN,Role.MODERATOR])=> 
    {(req: Request, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.headers.authorization;
        const token = Array.isArray(authHeader) ? authHeader[0].split(" ")[1] : authHeader?.split(" ")[1];

        if (!token) {
            res.status(401).json({ message: "Unauthorized: No token provided" });
            return;
        }

        const decodedToken = verifyToken(token);
        if (aud.length > 0 && !aud.includes(decodedToken.role)) {
            res.status(403).json({ message: "Forbidden: Insufficient permissions" });
            return;
        }
        (req as any).user = decodedToken;
        next();
    } catch (error) {
        next(error);
    }
}}