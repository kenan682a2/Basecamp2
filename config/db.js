import path from "path";
import Sequelize from "sequelize";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB = new Sequelize({
	dialect: "sqlite",
	storage: path.join(__dirname, "basecamp.sqlite"),
});

export default DB;
