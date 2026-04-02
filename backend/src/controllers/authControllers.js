import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Role from "../models/Role.js";
import { createActivityLog } from "../utils/activityLogHelper.js";

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

export const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, avatar, roleName } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        message: "Email đã tồn tại",
      });
    }

    let role = null;

    if (roleName) {
      role = await Role.findOne({ name: roleName.toLowerCase() });
    }

    if (!role) {
      role = await Role.findOne({ name: "member" });
    }

    if (!role) {
      return res.status(400).json({
        message: "Chưa có role mặc định. Hãy tạo role member trước",
      });
    }

    const user = new User({
      fullName,
      email,
      password,
      phone,
      avatar,
      role: role._id,
    });

    await user.save();

    const newUser = await User.findById(user._id).populate(
      "role",
      "name description permissions"
    );

    await createActivityLog({
      action: "REGISTER",
      description: `Người dùng ${newUser.fullName} đã đăng ký tài khoản`,
      user: newUser._id,
      targetModel: "User",
      targetId: newUser._id,
      newData: {
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role?.name || "",
      },
      ipAddress: req.ip,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: "Đăng ký thành công",
      token,
      user: newUser,
    });
  } catch (error) {
    console.error("Lỗi khi gọi register", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select("+password")
      .populate("role", "name description permissions");

    if (!user) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    await createActivityLog({
      action: "LOGIN",
      description: `Người dùng ${user.fullName} đã đăng nhập`,
      user: user._id,
      targetModel: "User",
      targetId: user._id,
      newData: {
        email: user.email,
        role: user.role?.name || "",
      },
      ipAddress: req.ip,
    });

    const token = generateToken(user._id);

    res.status(200).json({
      message: "Đăng nhập thành công",
      token,
      user,
    });
  } catch (error) {
    console.error("Lỗi khi gọi login", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "role",
      "name description permissions"
    );

    if (!user) {
      return res.status(404).json({
        message: "Người dùng không tồn tại",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Lỗi khi gọi getMe", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};