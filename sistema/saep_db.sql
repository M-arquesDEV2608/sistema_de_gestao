-- ==========================================================
-- SCRIPT DE CRIACAO E POPULACAO DO BANCO DE DADOS (SAEP)
-- ==========================================================

DROP TABLE IF EXISTS agendamentos;
DROP TABLE IF EXISTS pets;
DROP TABLE IF EXISTS tutores;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE tutores (
    id_tutor INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    cpf_cript VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL
);

CREATE TABLE pets (
    id_pet INTEGER PRIMARY KEY AUTOINCREMENT,
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(50) NOT NULL,
    id_tutor INTEGER NOT NULL,
    FOREIGN KEY (id_tutor) REFERENCES tutores(id_tutor) ON DELETE CASCADE
);

CREATE TABLE agendamentos (
    id_agendamento INTEGER PRIMARY KEY AUTOINCREMENT,
    data_hora DATETIME NOT NULL,
    observacao VARCHAR(255),
    id_pet INTEGER NOT NULL,
    FOREIGN KEY (id_pet) REFERENCES pets(id_pet) ON DELETE CASCADE
);

-- ==========================================================
-- POPULACAO INICIAL (Minimo de 3 registros por tabela)
-- ==========================================================

-- Senha padrao: 123456 (SHA-256)
INSERT INTO usuarios (nome, email, senha) VALUES
('Dr. Carlos Mendes', 'carlos@clinica.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'),
('Ana Paula Recepção', 'ana@clinica.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'),
('Arthur Vitor Admin', 'arthur@clinica.com', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92');

-- Tutores (CPFs criptografados)
INSERT INTO tutores (nome, cpf_cript, telefone) VALUES
('Mariana Silva', 'MTExLjIyMi4zMzMtNDQ=', '(11) 98765-4321'),
('Roberto Almeida', 'NTU1LjY2Ni43NzctODg=', '(11) 91234-5678'),
('Fernanda Costa', 'OTk5Ljg4OC43NzctNjY=', '(11) 99876-1234');

-- Pets
INSERT INTO pets (nome, especie, raca, id_tutor) VALUES
('Thor', 'Cachorro', 'Golden Retriever', 1),
('Mia', 'Gato', 'Siamês', 2),
('Bob', 'Cachorro', 'Poodle', 3);

-- Agendamentos (Meses variados para ordenacao por mes)
INSERT INTO agendamentos (data_hora, observacao, id_pet) VALUES
('2026-03-15 10:00:00', 'Vacinação anual V10', 1),
('2026-01-20 14:30:00', 'Consulta de rotina e check-up', 2),
('2026-02-10 09:15:00', 'Exame dermatológico', 3);
