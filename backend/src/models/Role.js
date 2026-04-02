import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên role là bắt buộc"],
      unique: true,
      trim: true,
      lowercase: true,
      enum: {
        values: ["admin", "manager", "member"],
        message: "Role không hợp lệ",
      },
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    permissions: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Role = mongoose.models.Role || mongoose.model("Role", roleSchema);

export default Role;