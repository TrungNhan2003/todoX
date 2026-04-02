import Tag from "../models/Tag.js";
import "../models/User.js";

export const getAllTags = async (req, res) => {
  try {
    const tags = await Tag.find()
      .populate("createdBy", "fullName email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(tags);
  } catch (error) {
    console.error("Lỗi khi gọi getAllTags", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getTagById = async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id).populate(
      "createdBy",
      "fullName email avatar"
    );

    if (!tag) {
      return res.status(404).json({
        message: "Tag không tồn tại",
      });
    }

    res.status(200).json(tag);
  } catch (error) {
    console.error("Lỗi khi gọi getTagById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createTag = async (req, res) => {
  try {
    const { name, color, description, createdBy, isActive } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Tên tag là bắt buộc",
      });
    }

    const existingTag = await Tag.findOne({ name: name.trim() });

    if (existingTag) {
      return res.status(400).json({
        message: "Tag đã tồn tại",
      });
    }

    const tag = new Tag({
      name,
      color,
      description,
      createdBy,
      isActive,
    });

    const newTag = await tag.save();

    const populatedTag = await Tag.findById(newTag._id).populate(
      "createdBy",
      "fullName email avatar"
    );

    res.status(201).json(populatedTag);
  } catch (error) {
    console.error("Lỗi khi gọi createTag", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateTag = async (req, res) => {
  try {
    const updatedTag = await Tag.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "fullName email avatar");

    if (!updatedTag) {
      return res.status(404).json({
        message: "Tag không tồn tại",
      });
    }

    res.status(200).json(updatedTag);
  } catch (error) {
    console.error("Lỗi khi gọi updateTag", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteTag = async (req, res) => {
  try {
    const deletedTag = await Tag.findByIdAndDelete(req.params.id);

    if (!deletedTag) {
      return res.status(404).json({
        message: "Tag không tồn tại",
      });
    }

    res.status(200).json({
      message: "Xóa tag thành công",
      tag: deletedTag,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteTag", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};