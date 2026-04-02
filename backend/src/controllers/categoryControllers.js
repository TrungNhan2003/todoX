import Category from "../models/Category.js";
import "../models/User.js";

export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json(categories);
  } catch (error) {
    console.error("Lỗi khi gọi getAllCategories", error);
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate(
      "createdBy",
      "fullName email"
    );

    if (!category) {
      return res.status(404).json({ message: "Category không tồn tại" });
    }

    res.status(200).json(category);
  } catch (error) {
    console.error("Lỗi khi gọi getCategoryById", error);
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, color, createdBy, isActive } = req.body;

    const category = new Category({
      name,
      description,
      color,
      createdBy,
      isActive,
    });

    const newCategory = await category.save();

    const populatedCategory = await Category.findById(newCategory._id).populate(
      "createdBy",
      "fullName email"
    );

    res.status(201).json(populatedCategory);
  } catch (error) {
    console.error("Lỗi khi gọi createCategory", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate("createdBy", "fullName email");

    if (!updatedCategory) {
      return res.status(404).json({ message: "Category không tồn tại" });
    }

    res.status(200).json(updatedCategory);
  } catch (error) {
    console.error("Lỗi khi gọi updateCategory", error);
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const deletedCategory = await Category.findByIdAndDelete(req.params.id);

    if (!deletedCategory) {
      return res.status(404).json({ message: "Category không tồn tại" });
    }

    res.status(200).json(deletedCategory);
  } catch (error) {
    console.error("Lỗi khi gọi deleteCategory", error);
    res.status(500).json({ message: "Lỗi hệ thống", error: error.message });
  }
};