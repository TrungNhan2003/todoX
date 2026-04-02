import Attachment from "../models/Attachment.js";
import "../models/User.js";
import "../models/Task.js";
import { createActivityLog } from "../utils/activityLogHelper.js";

export const getAllAttachments = async (req, res) => {
  try {
    const attachments = await Attachment.find()
      .populate("task", "title status")
      .populate("uploadedBy", "fullName email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(attachments);
  } catch (error) {
    console.error("Lỗi khi gọi getAllAttachments", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getAttachmentById = async (req, res) => {
  try {
    const attachment = await Attachment.findById(req.params.id)
      .populate("task", "title status")
      .populate("uploadedBy", "fullName email avatar");

    if (!attachment) {
      return res.status(404).json({
        message: "Attachment không tồn tại",
      });
    }

    res.status(200).json(attachment);
  } catch (error) {
    console.error("Lỗi khi gọi getAttachmentById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getAttachmentsByTask = async (req, res) => {
  try {
    const attachments = await Attachment.find({
      task: req.params.taskId,
    })
      .populate("task", "title status")
      .populate("uploadedBy", "fullName email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(attachments);
  } catch (error) {
    console.error("Lỗi khi gọi getAttachmentsByTask", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const uploadAttachment = async (req, res) => {
  try {
    const { task, uploadedBy } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Vui lòng chọn file để upload",
      });
    }

    const attachment = new Attachment({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      storage: "local",
      task: task || null,
      uploadedBy: uploadedBy || null,
    });

    const newAttachment = await attachment.save();

    const populatedAttachment = await Attachment.findById(newAttachment._id)
      .populate("task", "title status")
      .populate("uploadedBy", "fullName email avatar");

    await createActivityLog({
      action: "UPLOAD",
      description: `Upload file: ${populatedAttachment.originalName}`,
      user: uploadedBy || null,
      task: populatedAttachment.task?._id || populatedAttachment.task || null,
      targetModel: "Attachment",
      targetId: populatedAttachment._id,
      newData: {
        fileName: populatedAttachment.fileName,
        originalName: populatedAttachment.originalName,
        fileType: populatedAttachment.fileType,
        fileSize: populatedAttachment.fileSize,
      },
      ipAddress: req.ip,
    });

    res.status(201).json({
      message: "Upload file thành công",
      attachment: populatedAttachment,
    });
  } catch (error) {
    console.error("Lỗi khi gọi uploadAttachment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateAttachment = async (req, res) => {
  try {
    const oldAttachment = await Attachment.findById(req.params.id);

    if (!oldAttachment) {
      return res.status(404).json({
        message: "Attachment không tồn tại",
      });
    }

    const updatedAttachment = await Attachment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("task", "title status")
      .populate("uploadedBy", "fullName email avatar");

    await createActivityLog({
      action: "UPDATE",
      description: `Cập nhật attachment: ${
        updatedAttachment.originalName || updatedAttachment.fileName
      }`,
      user:
        updatedAttachment.uploadedBy?._id ||
        updatedAttachment.uploadedBy ||
        null,
      task: updatedAttachment.task?._id || updatedAttachment.task || null,
      targetModel: "Attachment",
      targetId: updatedAttachment._id,
      oldData: {
        fileName: oldAttachment.fileName,
        originalName: oldAttachment.originalName,
        fileType: oldAttachment.fileType,
        fileSize: oldAttachment.fileSize,
        fileUrl: oldAttachment.fileUrl,
      },
      newData: {
        fileName: updatedAttachment.fileName,
        originalName: updatedAttachment.originalName,
        fileType: updatedAttachment.fileType,
        fileSize: updatedAttachment.fileSize,
        fileUrl: updatedAttachment.fileUrl,
      },
      ipAddress: req.ip,
    });

    res.status(200).json(updatedAttachment);
  } catch (error) {
    console.error("Lỗi khi gọi updateAttachment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteAttachment = async (req, res) => {
  try {
    const deletedAttachment = await Attachment.findByIdAndDelete(req.params.id);

    if (!deletedAttachment) {
      return res.status(404).json({
        message: "Attachment không tồn tại",
      });
    }

    await createActivityLog({
      action: "DELETE",
      description: `Xóa attachment: ${
        deletedAttachment.originalName || deletedAttachment.fileName
      }`,
      user: deletedAttachment.uploadedBy || null,
      task: deletedAttachment.task || null,
      targetModel: "Attachment",
      targetId: deletedAttachment._id,
      oldData: {
        fileName: deletedAttachment.fileName,
        originalName: deletedAttachment.originalName,
        fileType: deletedAttachment.fileType,
        fileSize: deletedAttachment.fileSize,
        fileUrl: deletedAttachment.fileUrl,
      },
      ipAddress: req.ip,
    });

    res.status(200).json({
      message: "Xóa attachment thành công",
      attachment: deletedAttachment,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteAttachment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};