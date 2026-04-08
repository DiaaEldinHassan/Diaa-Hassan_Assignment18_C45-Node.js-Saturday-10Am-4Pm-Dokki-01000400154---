import { User } from "../../DB/models/users.model";
import { redisService } from "../../common/services/redis.service";

class UsersService {
  async getUserData(userId: string) {
    try {
      const user = await User.findById(userId).select("-password -__v");
      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      console.error("Get user data failed:", error);
      throw new Error(error instanceof Error ? error.message : "Get User Data Error");
    }
  }

  async updateUserData(userId: string, data: any) {
    try {
      const { password, role, provider, email, ...updateData } = data;
      
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
      ).select("-password -__v");

      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      console.error("Update user data failed:", error);
      throw new Error(error instanceof Error ? error.message : "Update User Data Error");
    }
  }

  async confirmOtp(email: string, otp: string) {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const storedOtp = await redisService.getOtp(normalizedEmail);
      if (!storedOtp || storedOtp !== otp) {
        throw new Error("Invalid or expired OTP");
      }

      const user = await User.findOneAndUpdate(
        { email: normalizedEmail },
        { $set: { confirmed: true } },
        { new: true }
      );

      if (!user) {
        throw new Error("User not found");
      }

      await redisService.deleteOtp(normalizedEmail);
      return user;
    } catch (error) {
      console.error("Confirm OTP failed:", error);
      throw new Error(error instanceof Error ? error.message : "Confirm OTP Error");
    }
  }
}

export const usersService = new UsersService();
