import { DataTypes } from "sequelize";
import DB from "../config/db.js";

export const UserModel = DB.define("User", {
	id: {
		type: DataTypes.INTEGER,
		autoIncrement: true,
		primaryKey: true,
	},
	name: DataTypes.STRING,
	email: { type: DataTypes.STRING, unique: true },
	password: DataTypes.STRING,
	// Admin flag to allow admin users access to /admin
	isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
});
