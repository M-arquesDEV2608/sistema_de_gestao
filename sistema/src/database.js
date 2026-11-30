// Módulo de conexão centralizado com saep.db utilizado por index.js
const sqlite3 = require('sqlite3').verbose();
module.exports = new sqlite3.Database('saep.db');
