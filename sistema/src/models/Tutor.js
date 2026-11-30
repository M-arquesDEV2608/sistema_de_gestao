const db = require('../database/sqlite');

function criptografarCPF(cpf) {
    return Buffer.from(cpf, 'utf8').toString('base64');
}

function descriptografarCPF(cpfCript) {
    try {
        return Buffer.from(cpfCript, 'base64').toString('utf8');
    } catch {
        return cpfCript;
    }
}

const Tutor = {
    listar(termo, callback) {
        db.all('SELECT * FROM tutores ORDER BY id_tutor ASC', [], (err, rows) => {
            if (err) return callback(err);
            const busca = (termo || '').toLowerCase().trim();
            const lista = rows.map(t => ({
                id_tutor: t.id_tutor,
                nome: t.nome,
                cpf: descriptografarCPF(t.cpf_cript),
                cpf_cript: t.cpf_cript,
                telefone: t.telefone
            })).filter(t => !busca || t.nome.toLowerCase().includes(busca) || t.cpf.includes(busca));
            callback(null, lista);
        });
    },
    criar({ nome, cpf, telefone }, callback) {
        db.run('INSERT INTO tutores (nome, cpf_cript, telefone) VALUES (?, ?, ?)',
            [nome, criptografarCPF(cpf), telefone], callback);
    },
    atualizar(id, { nome, cpf, telefone }, callback) {
        db.run('UPDATE tutores SET nome = ?, cpf_cript = ?, telefone = ? WHERE id_tutor = ?',
            [nome, criptografarCPF(cpf), telefone, id], callback);
    },
    descriptografarCPF
};

module.exports = Tutor;
