import User from "../models/User.js";
import Role from "../models/Role.js";

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .populate("role", "name description permissions")
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    console.error("Lỗi khi gọi getAllUsers", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "role",
      "name description permissions"
    );

    if (!user) {
      return res.status(404).json({
        message: "User không tồn tại",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Lỗi khi gọi getUserById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = ["fullName", "phone", "avatar"];
    const payload = {};

    allowedFields.forEach((field) => {
      if (field in req.body) {
        payload[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(req.user._id, payload, {
      new: true,
      runValidators: true,
    }).populate("role", "name description permissions");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Lỗi khi gọi updateMyProfile", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateUserById = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (payload.roleName) {
      const role = await Role.findOne({ name: payload.roleName.toLowerCase() });

      if (!role) {
        return res.status(400).json({
          message: "Role không tồn tại",
        });
      }

      payload.role = role._id;
      delete payload.roleName;
    }

    delete payload.password;

    const updatedUser = await User.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate("role", "name description permissions");

    if (!updatedUser) {
      return res.status(404).json({
        message: "User không tồn tại",
      });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Lỗi khi gọi updateUserById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const changeMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Vui lòng nhập currentPassword và newPassword",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User không tồn tại",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        message: "Mật khẩu hiện tại không đúng",
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      message: "Đổi mật khẩu thành công",
    });
  } catch (error) {
    console.error("Lỗi khi gọi changeMyPassword", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteUserById = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "User không tồn tại",
      });
    }

    res.status(200).json({
      message: "Xóa user thành công",
      user: deletedUser,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteUserById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};