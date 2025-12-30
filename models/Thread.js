import { DataTypes } from "sequelize";
import DB from "../config/db.js";
import { ProjectModel } from "./Project.js";
import { UserModel } from "./User.js";

export const ThreadModel = DB.define("Thread", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  projectId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
});

ProjectModel.hasMany(ThreadModel, {
  foreignKey: "projectId",
  as: "threads",
  onDelete: "CASCADE",
});

ThreadModel.belongsTo(ProjectModel, {
  foreignKey: "projectId",
  as: "project",
});

UserModel.hasMany(ThreadModel, {
  foreignKey: "userId",
  as: "createdThreads",
  onDelete: "CASCADE",
});

ThreadModel.belongsTo(UserModel, {
  foreignKey: "userId",
  as: "creator",
});
