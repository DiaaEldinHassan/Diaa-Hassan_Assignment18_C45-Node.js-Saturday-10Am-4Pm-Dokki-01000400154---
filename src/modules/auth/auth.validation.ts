import {z} from "zod";
import { Role, Provider } from "../../common";

export const registerSchema = z.object({
    username: z.string().min(3, "Name must be at least 3 characters long"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    role: z.enum([Role.USER, Role.ADMIN, Role.SUPER_ADMIN, Role.MODERATOR]).default(Role.USER),
    phone: z.array(z.string().min(10, "Phone number must be at least 10 digits long")).optional(),
    bio: z.string().optional(),
    profilePicture: z.string().optional(),
    provider: z.enum([Provider.GOOGLE, Provider.LOCAL]).default(Provider.LOCAL),
});

export const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
});