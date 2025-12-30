import { DataTypes } from "sequelize";
import DB from "../config/db.js";

export const ProjectModel = DB.define("Project", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  title: DataTypes.STRING,
  description: DataTypes.TEXT,
  ownerEmail: DataTypes.STRING,
});
