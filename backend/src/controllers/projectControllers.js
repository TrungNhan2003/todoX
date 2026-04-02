import Project from "../models/Project.js";
import "../models/User.js";

export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "fullName email")
      .populate("members", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json(projects);
  } catch (error) {
    console.error("Lỗi khi gọi getAllProjects", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "fullName email")
      .populate("members", "fullName email");

    if (!project) {
      return res.status(404).json({ message: "Project không tồn tại" });
    }

    res.status(200).json(project);
  } catch (error) {
    console.error("Lỗi khi gọi getProjectById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      owner,
      members,
      status,
      startDate,
      endDate,
      isArchived,
    } = req.body;

    const project = new Project({
      name,
      description,
      owner,
      members,
      status,
      startDate,
      endDate,
      isArchived,
    });

    const newProject = await project.save();

    const populatedProject = await Project.findById(newProject._id)
      .populate("owner", "fullName email")
      .populate("members", "fullName email");

    res.status(201).json(populatedProject);
  } catch (error) {
    console.error("Lỗi khi gọi createProject", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("owner", "fullName email")
      .populate("members", "fullName email");

    if (!updatedProject) {
      return res.status(404).json({ message: "Project không tồn tại" });
    }

    res.status(200).json(updatedProject);
  } catch (error) {
    console.error("Lỗi khi gọi updateProject", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const deletedProject = await Project.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).json({ message: "Project không tồn tại" });
    }

    res.status(200).json(deletedProject);
  } catch (error) {
    console.error("Lỗi khi gọi deleteProject", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};