import { DataTypes } from "sequelize";
import DB from "../config/db.js";
import { UserModel } from "./User.js";
import { ProjectModel } from "./Project.js";

export const ProjectMemberModel = DB.define(
  "ProjectMember",
  {
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "member",
    },
  },
  {
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["projectId", "userId"],
      },
    ],
  }
);

ProjectModel.belongsToMany(UserModel, {
  through: ProjectMemberModel,
  as: "members",
  foreignKey: "projectId",
  otherKey: "userId",
});

UserModel.belongsToMany(ProjectModel, {
  through: ProjectMemberModel,
  as: "sharedProjects",
  foreignKey: "userId",
  otherKey: "projectId",
});

export default ProjectMemberModel;
