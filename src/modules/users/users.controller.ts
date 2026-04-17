import { Router } from "express";
import type {
  Router as RouterType,
  Request,
  Response,
  NextFunction,
} from "express";
import { authMiddleware, upload } from "../../middleware";
import { Role } from "../../common";
import { validate } from "../../middleware";
import { updateUserDataSchema, profilePicSchema } from "./users.validation";

import { usersService } from "./users.service";

export const router: RouterType = Router();

router.get(
  "/me",
  authMiddleware([Role.USER, Role.MODERATOR, Role.ADMIN, Role.SUPER_ADMIN]),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user.userId;
      const user = await usersService.getUserData(userId);
      res.status(200).json({ message: "User data retrieved", user });
    } catch (error) {
      next(error);
    }
  },
);

router.patch(
  "/me",
  authMiddleware([Role.USER, Role.MODERATOR, Role.ADMIN, Role.SUPER_ADMIN]),
  validate(updateUserDataSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user.userId;
      const updatedUser = await usersService.updateUserData(userId, req.body);
      res
        .status(200)
        .json({ message: "User updated successfully", user: updatedUser });
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/profile-picture",
  authMiddleware([Role.USER, Role.ADMIN, Role.MODERATOR, Role.SUPER_ADMIN]),
  upload.single("ProfilePic"),
  validate(profilePicSchema),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user.userId;
      const file = req.file;
      const userAct = await usersService.uploadProfilePic(userId, file);
      res.status(200).json({
        message: "Profile picture updated successfully",
        user: userAct,
      });
    } catch (error) {
      next(error);
    }
  },
);
