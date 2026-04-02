import ActivityLog from "../models/ActivityLog.js";

export const createActivityLog = async ({
  action,
  description = "",
  user = null,
  task = null,
  project = null,
  targetModel = "",
  targetId = null,
  oldData = null,
  newData = null,
  ipAddress = "",
}) => {
  try {
    await ActivityLog.create({
      action,
      description,
      user,
      task,
      project,
      targetModel,
      targetId,
      oldData,
      newData,
      ipAddress,
    });
  } catch (error) {
    console.error("Lỗi khi tạo ActivityLog", error.message);
  }
};