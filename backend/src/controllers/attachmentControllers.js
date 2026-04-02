import Attachment from "../models/Attachment.js";
import "../models/User.js";
import "../models/Task.js";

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

    if (!updatedAttachment) {
      return res.status(404).json({
        message: "Attachment không tồn tại",
      });
    }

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