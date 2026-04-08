import { Router } from "express";
import type {
  Router as RouterType,
  Request,
  Response,
  NextFunction,
} from "express";
import { auth } from "./auth.service";
import { validate } from "../../middleware";
import { registerSchema, loginSchema } from "./auth.validation";

export const router: RouterType = Router();

router.post(
  "/signUp",
  validate(registerSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const registerData=req.body;
        const result=await auth.signUp(registerData);
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            statusCode: 201,
            data: result,
        });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/signIn",
  validate(loginSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const registerData=req.body;
        const result=await auth.signIn(registerData);
        res.status(200).json({
            success: true,
            message: "User signed in successfully",
            statusCode: 200,
            data: result,
        });
    } catch (error) {
      next(error);
    }
  },
);
