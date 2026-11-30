const db = require('../database/sqlite');

const Pet = {
    listar(callback) {
        const sql = `
            SELECT p.id_pet, p.nome, p.especie, p.raca, p.id_tutor, t.nome AS nome_tutor
            FROM pets p
            INNER JOIN tutores t ON p.id_tutor = t.id_tutor
            ORDER BY p.id_pet ASC
        `;
        db.all(sql, [], callback);
    },
    criar({ nome, especie, raca, id_tutor }, callback) {
        db.run('INSERT INTO pets (nome, especie, raca, id_tutor) VALUES (?, ?, ?, ?)',
            [nome, especie, raca, id_tutor], callback);
    }
};

module.exports = Pet;
