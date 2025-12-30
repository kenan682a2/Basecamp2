import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '..', 'config', 'basecamp.sqlite');

const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error('Failed to open DB:', err.message);
    process.exit(1);
  }
});

function run(q) {
  return new Promise((resolve, reject) => db.all(q, (err, rows) => err ? reject(err) : resolve(rows)));
}

(async () => {
  try {
    console.log('DB path:', dbPath);

    const duplicates = await run(`SELECT id, COUNT(*) as c FROM Users GROUP BY id HAVING c>1;`);
    const nulls = await run(`SELECT rowid, * FROM Users WHERE id IS NULL;`);
    const maxIdRow = await run(`SELECT MAX(id) as maxId FROM Users;`);
    const maxId = (maxIdRow && maxIdRow[0] && maxIdRow[0].maxId) || null;

    if (duplicates.length) {
      console.log('Duplicate id values found:');
      console.table(duplicates);
    } else {
      console.log('No duplicate id values found.');
    }

    if (nulls.length) {
      console.log('Rows with NULL id (showing rowid and email/name):');
      console.table(nulls.map(r => ({ rowid: r.rowid, id: r.id, email: r.email, name: r.name }))); 
    } else {
      console.log('No NULL id rows found.');
    }

    console.log('Current max(id):', maxId);
    console.log('\nIf there are duplicates or NULL ids, follow the recommended fixes in the README below.');

  } catch (err) {
    console.error('Error while checking Users:', err.message || err);
  } finally {
    db.close();
  }
})();
