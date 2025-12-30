import { DataTypes } from "sequelize";
import DB from "../config/db.js";
import { ThreadModel } from "./Thread.js";
import { UserModel } from "./User.js";

export const MessageModel = DB.define("Message", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  threadId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  body: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
});

ThreadModel.hasMany(MessageModel, {
  foreignKey: "threadId",
  as: "messages",
  onDelete: "CASCADE",
});

MessageModel.belongsTo(ThreadModel, {
  foreignKey: "threadId",
  as: "thread",
});

UserModel.hasMany(MessageModel, {
  foreignKey: "userId",
  as: "messages",
  onDelete: "CASCADE",
});

MessageModel.belongsTo(UserModel, {
  foreignKey: "userId",
  as: "author",
});
