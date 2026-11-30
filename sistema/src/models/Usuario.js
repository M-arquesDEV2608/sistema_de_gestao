const db = require('../database/sqlite');
const crypto = require('crypto');

const Usuario = {
    autenticar(email, senha, callback) {
        const senhaHash = crypto.createHash('sha256').update(senha || '').digest('hex');
        db.get('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email, senhaHash], callback);
    }
};

module.exports = Usuario;
