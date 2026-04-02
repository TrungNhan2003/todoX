import Team from "../models/Team.js";
import "../models/User.js";

export const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("leader", "fullName email avatar")
      .populate("members", "fullName email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json(teams);
  } catch (error) {
    console.error("Lỗi khi gọi getAllTeams", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate("leader", "fullName email avatar")
      .populate("members", "fullName email avatar");

    if (!team) {
      return res.status(404).json({
        message: "Team không tồn tại",
      });
    }

    res.status(200).json(team);
  } catch (error) {
    console.error("Lỗi khi gọi getTeamById", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const createTeam = async (req, res) => {
  try {
    const { name, description, leader, members, isActive } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Tên team là bắt buộc",
      });
    }

    const existingTeam = await Team.findOne({ name: name.trim() });

    if (existingTeam) {
      return res.status(400).json({
        message: "Team đã tồn tại",
      });
    }

    const team = new Team({
      name,
      description,
      leader,
      members,
      isActive,
    });

    const newTeam = await team.save();

    const populatedTeam = await Team.findById(newTeam._id)
      .populate("leader", "fullName email avatar")
      .populate("members", "fullName email avatar");

    res.status(201).json(populatedTeam);
  } catch (error) {
    console.error("Lỗi khi gọi createTeam", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const updateTeam = async (req, res) => {
  try {
    const updatedTeam = await Team.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("leader", "fullName email avatar")
      .populate("members", "fullName email avatar");

    if (!updatedTeam) {
      return res.status(404).json({
        message: "Team không tồn tại",
      });
    }

    res.status(200).json(updatedTeam);
  } catch (error) {
    console.error("Lỗi khi gọi updateTeam", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};

export const deleteTeam = async (req, res) => {
  try {
    const deletedTeam = await Team.findByIdAndDelete(req.params.id);

    if (!deletedTeam) {
      return res.status(404).json({
        message: "Team không tồn tại",
      });
    }

    res.status(200).json({
      message: "Xóa team thành công",
      team: deletedTeam,
    });
  } catch (error) {
    console.error("Lỗi khi gọi deleteTeam", error);
    res.status(500).json({
      message: "Lỗi hệ thống",
      error: error.message,
    });
  }
};