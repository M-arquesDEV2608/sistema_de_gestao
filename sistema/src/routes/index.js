const express = require('express');
const router = express.Router();
const { criarSessao, encerrarSessao, verificarAuth } = require('../middlewares/auth');
const Usuario = require('../models/Usuario');
const Tutor = require('../models/Tutor');
const Pet = require('../models/Pet');
const Agendamento = require('../models/Agendamento');

router.post('/login', (req, res) => {
    const { email, senha } = req.body;
    Usuario.autenticar(email, senha, (err, usuario) => {
        if (err) return res.status(500).json({ erro: 'Erro no servidor.' });
        if (!usuario) return res.status(401).json({ erro: 'E-mail ou senha inválidos!' });
        const token = criarSessao(usuario);
        res.json({ token, nome: usuario.nome });
    });
});

router.post('/logout', (req, res) => {
    encerrarSessao(req.headers['authorization']);
    res.json({ mensagem: 'Logout realizado com sucesso.' });
});

router.get('/tutores', verificarAuth, (req, res) => {
    Tutor.listar(req.query.busca, (err, lista) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(lista);
    });
});

router.post('/tutores', verificarAuth, (req, res) => {
    Tutor.criar(req.body, (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Tutor cadastrado com CPF criptografado!' });
    });
});

router.put('/tutores/:id', verificarAuth, (req, res) => {
    Tutor.atualizar(req.params.id, req.body, (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Tutor atualizado com sucesso!' });
    });
});

router.get('/pets', verificarAuth, (req, res) => {
    Pet.listar((err, lista) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(lista);
    });
});

router.post('/pets', verificarAuth, (req, res) => {
    Pet.criar(req.body, (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Pet cadastrado e associado ao tutor!' });
    });
});

router.get('/agendamentos', verificarAuth, (req, res) => {
    Agendamento.listarOrdenadoPorMes((err, lista) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(lista);
    });
});

router.post('/agendamentos', verificarAuth, (req, res) => {
    Agendamento.criar(req.body, (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Agendamento cadastrado com sucesso!' });
    });
});

router.put('/agendamentos/:id', verificarAuth, (req, res) => {
    Agendamento.atualizarData(req.params.id, req.body.data_hora, (err) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json({ mensagem: 'Data do agendamento atualizada!' });
    });
});

module.exports = router;
