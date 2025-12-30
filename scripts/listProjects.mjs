import DB from '../config/db.js';
import { ProjectModel } from '../models/Project.js';

(async function(){
  await DB.sync();
  const projects = await ProjectModel.findAll({ raw: true });
  console.log('Projects:', projects);
  process.exit(0);
})();