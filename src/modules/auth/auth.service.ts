import {
  userData,
  userService,
  compareHash,
  generateToken,
  encrypt,
} from "../../common";

class Auth {
  constructor() {}
  async signUp(userData: userData) {
    try {
      const user = await userService.findByEmail(userData.email);
      if (user) {
        throw new Error("User already exists");
      }
      const encryptedPhone =
        userData.phone?.map((phone) => encrypt(phone)) ?? [];
      const newUser = await userService.createNewInstance({
        ...userData,
        phone: encryptedPhone,
      });
      return newUser;
    } catch (error) {
      throw new Error("Sign Up Error");
    }
  }
  async signIn(userData: userData) {
    try {
      const user = await userService.findByEmail(userData.email);
      if (!user) {
        throw new Error("User not found");
      }
      const isPasswordValid = await compareHash(
        userData.password,
        user.password,
      );
      if (!isPasswordValid) {
        throw new Error("Invalid password");
      }
      const token = generateToken({ userId: user._id, role: user.role });
      return token;
    } catch (error) {
      throw new Error("Sign In Error");
    }
  }
}

export const auth = new Auth();
