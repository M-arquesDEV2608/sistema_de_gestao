const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../saep.db');
const sqlPath = path.join(__dirname, '../../saep_db.sql');

const db = new sqlite3.Database(dbPath);

if (!fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0) {
    const sql = fs.readFileSync(sqlPath, 'utf8');
    db.exec(sql);
}

module.exports = db;
