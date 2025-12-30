import { DataTypes } from "sequelize";
import DB from "../config/db.js";
import { ProjectModel } from "./Project.js";
import { UserModel } from "./User.js";

export const AttachmentModel = DB.define("Attachment", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  originalName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  storedName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  mimeType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  size: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

ProjectModel.hasMany(AttachmentModel, {
  foreignKey: "projectId",
  as: "attachments",
  onDelete: "CASCADE",
});

AttachmentModel.belongsTo(ProjectModel, {
  foreignKey: "projectId",
  as: "project",
});

UserModel.hasMany(AttachmentModel, {
  foreignKey: "userId",
  as: "uploadedAttachments",
  onDelete: "CASCADE",
});

AttachmentModel.belongsTo(UserModel, {
  foreignKey: "userId",
  as: "uploader",
});
