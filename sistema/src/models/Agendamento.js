const db = require('../database/sqlite');
const Tutor = require('./Tutor');

const Agendamento = {
    listarOrdenadoPorMes(callback) {
        const sql = `
            SELECT 
                a.id_agendamento,
                a.data_hora,
                CAST(strftime('%m', a.data_hora) AS INTEGER) AS mes_agendamento,
                a.observacao,
                p.id_pet, p.nome AS pet_nome, p.especie AS pet_especie, p.raca AS pet_raca,
                t.id_tutor, t.nome AS tutor_nome, t.cpf_cript AS tutor_cpf_cript, t.telefone AS tutor_telefone
            FROM agendamentos a
            INNER JOIN pets p ON a.id_pet = p.id_pet
            INNER JOIN tutores t ON p.id_tutor = t.id_tutor
            ORDER BY mes_agendamento ASC, a.data_hora ASC
        `;
        db.all(sql, [], (err, rows) => {
            if (err) return callback(err);
            const resultado = rows.map(ag => ({
                ...ag,
                tutor_cpf: Tutor.descriptografarCPF(ag.tutor_cpf_cript)
            }));
            callback(null, resultado);
        });
    },
    criar({ data_hora, observacao, id_pet }, callback) {
        const dt = data_hora.replace('T', ' ');
        db.run('INSERT INTO agendamentos (data_hora, observacao, id_pet) VALUES (?, ?, ?)',
            [dt, observacao, id_pet], callback);
    },
    atualizarData(id, data_hora, callback) {
        const dt = data_hora.replace('T', ' ');
        db.run('UPDATE agendamentos SET data_hora = ? WHERE id_agendamento = ?',
            [dt, id], callback);
    }
};

module.exports = Agendamento;
