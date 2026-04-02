import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: [true, "Tên file là bắt buộc"],
      trim: true,
    },
    originalName: {
      type: String,
      default: "",
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, "Đường dẫn file là bắt buộc"],
      trim: true,
    },
    fileType: {
      type: String,
      default: "",
      trim: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    storage: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local",
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Attachment =
  mongoose.models.Attachment ||
  mongoose.model("Attachment", attachmentSchema);

export default Attachment;