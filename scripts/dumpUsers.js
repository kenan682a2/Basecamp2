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

function all(q) { return new Promise((res, rej) => db.all(q, (e,r) => e ? rej(e) : res(r))); }
(async () => {
  try {
    console.log('DB path:', dbPath);
    console.log('\nPRAGMA table_info(Users):');
    console.table(await all("PRAGMA table_info('Users');"));

    console.log('\nPRAGMA index_list(Users):');
    console.table(await all("PRAGMA index_list('Users');"));

    console.log('\nPRAGMA index_info for each index:');
    const indices = await all("PRAGMA index_list('Users');");
    for (const idx of indices) {
      console.log('\nIndex:', idx.name);
      console.table(await all(`PRAGMA index_info('${idx.name}');`));
    }

    console.log('\nsqlite_sequence for Users:');
    console.table(await all("SELECT * FROM sqlite_sequence WHERE name='Users';"));

    console.log('\nAll Users rows (rowid, id, email, name, createdAt, updatedAt):');
    const rows = await all('SELECT rowid, id, name, email, createdAt, updatedAt, isAdmin FROM Users ORDER BY rowid;');
    console.table(rows);

    console.log('\nCount rows:');
    const cnt = await all('SELECT COUNT(*) as c FROM Users;');
    console.table(cnt);

  } catch (err) {
    console.error('Error:', err.message || err);
  } finally {
    db.close();
  }
})();
