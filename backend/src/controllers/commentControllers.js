import Comment from "../models/Comment.js";
import "../models/User.js";
import "../models/Task.js";

export const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("parentComment", "content")
      .sort({ createdAt: -1 });

    res.status(200).json(comments);
  } catch (error) {
    console.error("Lỗi khi gọi getAllComments", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getCommentById = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("parentComment", "content");

    if (!comment) {
      return res.status(404).json({
        message: "Comment không tồn tại",
      });
    }

    res.status(200).json(comment);
  } catch (error) {
    console.error("Lỗi khi gọi getCommentById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getCommentsByTask = async (req, res) => {
  try {
    const comments = await Comment.find({
      task: req.params.taskId,
      isDeleted: false,
    })
      .populate("user", "fullName email avatar")
      .populate("parentComment", "content")
      .sort({ createdAt: 1 });

    res.status(200).json(comments);
  } catch (error) {
    console.error("Lỗi khi gọi getCommentsByTask", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createComment = async (req, res) => {
  try {
    const { content, task, user, parentComment } = req.body;

    if (!content || !task || !user) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ content, task, user",
      });
    }

    const comment = new Comment({
      content,
      task,
      user,
      parentComment,
    });

    const newComment = await comment.save();

    const populatedComment = await Comment.findById(newComment._id)
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("parentComment", "content");

    res.status(201).json(populatedComment);
  } catch (error) {
    console.error("Lỗi khi gọi createComment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateComment = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      edited: true,
    };

    const updatedComment = await Comment.findByIdAndUpdate(
      req.params.id,
      payload,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("user", "fullName email avatar")
      .populate("task", "title status")
      .populate("parentComment", "content");

    if (!updatedComment) {
      return res.status(404).json({
        message: "Comment không tồn tại",
      });
    }

    res.status(200).json(updatedComment);
  } catch (error) {
    console.error("Lỗi khi gọi updateComment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const deletedComment = await Comment.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!deletedComment) {
      return res.status(404).json({
        message: "Comment không tồn tại",
      });
    }

    res.status(200).json({
      message: "Xóa comment thành công",
      comment: deletedComment,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteComment", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};