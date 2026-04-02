import jwt from "jsonwebtoken";
import User from "../models/User.js";
import "../models/Role.js";

export const protect = async (req, res, next) => {
  try {
    let token = null;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Không có token, truy cập bị từ chối",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).populate(
      "role",
      "name description permissions"
    );

    if (!user) {
      return res.status(401).json({
        message: "Người dùng không tồn tại",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Lỗi khi gọi protect", error);
    res.status(401).json({
      message: "Token không hợp lệ hoặc đã hết hạn",
      error: error.message,
    });
  }
};

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !req.user.role) {
        return res.status(403).json({
          message: "Bạn không có quyền truy cập",
        });
      }

      const userRole = req.user.role.name;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          message: "Bạn không có quyền thực hiện chức năng này",
        });
      }

      next();
    } catch (error) {
      console.error("Lỗi khi gọi authorize", error);
      res.status(500).json({
        message: "Lỗi hệ thống",
        error: error.message,
      });
    }
  };
};