const crypto = require('crypto');

const TEMPO_EXPIRACAO_MS = 15 * 60 * 1000;
const sessoes = {};

function criarSessao(usuario) {
    const token = crypto.randomUUID();
    sessoes[token] = {
        id_usuario: usuario.id_usuario,
        nome: usuario.nome,
        expiraEm: Date.now() + TEMPO_EXPIRACAO_MS
    };
    return token;
}

function encerrarSessao(token) {
    if (token && sessoes[token]) delete sessoes[token];
}

function verificarAuth(req, res, next) {
    const token = req.headers['authorization'];
    if (!token || !sessoes[token]) {
        return res.status(401).json({ erro: 'Acesso negado. Faça login novamente.' });
    }
    if (Date.now() > sessoes[token].expiraEm) {
        delete sessoes[token];
        return res.status(401).json({ erro: 'Sessão expirada por inatividade!' });
    }
    sessoes[token].expiraEm = Date.now() + TEMPO_EXPIRACAO_MS;
    req.usuario = sessoes[token];
    next();
}

module.exports = { criarSessao, encerrarSessao, verificarAuth };
