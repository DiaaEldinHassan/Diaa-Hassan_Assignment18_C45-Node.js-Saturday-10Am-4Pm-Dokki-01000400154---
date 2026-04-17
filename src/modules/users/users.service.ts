import type { ObjectId } from "mongoose";
import { User } from "../../DB/models/users.model";
import { redisService } from "../../common/services/redis.service";
import { v2 as cloudinary } from "cloudinary";
import { uniqueNameGenerator } from "../../common";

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
      throw new Error(
        error instanceof Error ? error.message : "Get User Data Error",
      );
    }
  }

  async updateUserData(userId: string, data: any) {
    try {
      const { password, role, provider, email, ...updateData } = data;

      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true },
      ).select("-password -__v");

      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      console.error("Update user data failed:", error);
      throw new Error(
        error instanceof Error ? error.message : "Update User Data Error",
      );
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
        { new: true },
      );

      if (!user) {
        throw new Error("User not found");
      }

      await redisService.deleteOtp(normalizedEmail);
      return user;
    } catch (error) {
      console.error("Confirm OTP failed:", error);
      throw new Error(
        error instanceof Error ? error.message : "Confirm OTP Error",
      );
    }
  }

  async uploadProfilePic(userid: ObjectId, file: any): Promise<string> {
    const searchResult = await this.getFilesCount(userid);
    if (searchResult.total_count >= 5) {
      const oldestFile = searchResult.resources[0];
      await cloudinary.uploader.destroy(oldestFile.public_id);
    }
    return new Promise((resolve, reject) => {
      const userFolder = `profile_pics/${userid.toString()}`;
      const uniqueFilename = uniqueNameGenerator(userid);
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: userFolder,
          public_id: uniqueFilename,
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload error:", error);
            return reject(new Error("Failed to upload image to Cloudinary"));
          }

          if (result) {
            resolve(result.secure_url);
          } else {
            reject(new Error("No result from Cloudinary upload"));
          }
        },
      );
      stream.end(file.buffer);
    });
  }
  async getFilesCount(userId: ObjectId): Promise<any> {
    try {
      const userFolder = `profile_pics/${userId.toString()}`;
      const result = await cloudinary.search
        .expression(`folder:${userFolder}/*`)
        .sort_by("created_at", "asc")
        .execute();
      return result;
    } catch (error) {
      console.error("Get files count failed:", error);
      throw new Error(
        error instanceof Error ? error.message : "Get Files Count Error",
      );
    }
  }
}

export const usersService = new UsersService();
