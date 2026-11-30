const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'saep.db');
const sqlPath = path.join(__dirname, 'saep_db.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const db = new sqlite3.Database(dbPath);
db.exec(sql, (err) => {
    if (err) console.error('Erro ao popular banco:', err.message);
    else console.log('Banco saep.db criado e populado com sucesso!');
    db.close();
});
