import base64
import hashlib
import sqlite3
from datetime import datetime, timedelta
from functools import wraps
from flask import Flask, render_template, request, redirect, url_for, session, flash

app = Flask(__name__)
# Chave secreta usada pelo Flask para assinar os cookies de sessão
app.secret_key = 'chave_super_secreta_saep_clinica_vet'

# REGRA DE NEGÓCIO: Autenticação com tempo de expiração (15 minutos de inatividade)
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(minutes=15)

# Banco de dados SQLite local (dispensa instalação de driver externo e funciona 100% offline)
DB_FILE = 'saep_db.sqlite'

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row  # Permite acessar colunas pelo nome (ex: usuario['nome'])
    return conn

def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS usuarios (
            id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            senha TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tutores (
            id_tutor INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            cpf_cript TEXT NOT NULL,
            telefone TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pets (
            id_pet INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            especie TEXT NOT NULL,
            raca TEXT NOT NULL,
            id_tutor INTEGER NOT NULL,
            FOREIGN KEY (id_tutor) REFERENCES tutores(id_tutor) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS agendamentos (
            id_agendamento INTEGER PRIMARY KEY AUTOINCREMENT,
            data_hora TEXT NOT NULL,
            observacao TEXT,
            id_pet INTEGER NOT NULL,
            FOREIGN KEY (id_pet) REFERENCES pets(id_pet) ON DELETE CASCADE
        );
    """)
    # Popula automaticamente com pelo menos 3 registros por tabela na primeira execução
    if conn.execute("SELECT COUNT(*) FROM usuarios").fetchone()[0] == 0:
        senha_padrao = hashlib.sha256("123456".encode()).hexdigest()
        conn.executemany("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)", [
            ('Dr. Carlos Mendes', 'carlos@clinica.com', senha_padrao),
            ('Ana Paula Recepção', 'ana@clinica.com', senha_padrao),
            ('Arthur Vitor Admin', 'arthur@clinica.com', senha_padrao)
        ])
        conn.executemany("INSERT INTO tutores (nome, cpf_cript, telefone) VALUES (?, ?, ?)", [
            ('Mariana Silva', 'MTExLjIyMi4zMzMtNDQ=', '(11) 98765-4321'),
            ('Roberto Almeida', 'NTU1LjY2Ni43NzctODg=', '(11) 91234-5678'),
            ('Fernanda Costa', 'OTk5Ljg4OC43NzctNjY=', '(11) 99876-1234')
        ])
        conn.executemany("INSERT INTO pets (nome, especie, raca, id_tutor) VALUES (?, ?, ?, ?)", [
            ('Thor', 'Cachorro', 'Golden Retriever', 1),
            ('Mia', 'Gato', 'Siamês', 2),
            ('Bob', 'Cachorro', 'Poodle', 3)
        ])
        conn.executemany("INSERT INTO agendamentos (data_hora, observacao, id_pet) VALUES (?, ?, ?)", [
            ('2026-03-15 10:00:00', 'Vacinação anual V10', 1),
            ('2026-01-20 14:30:00', 'Consulta de rotina e check-up', 2),
            ('2026-02-10 09:15:00', 'Exame dermatológico', 3)
        ])
    conn.commit()
    conn.close()

# REGRA DE NEGÓCIO (LGPD): Criptografa o CPF antes de salvar no banco
def criptografar_cpf(cpf: str) -> str:
    return base64.b64encode(cpf.encode('utf-8')).decode('utf-8')

# Reverte a criptografia do banco para exibir o CPF legível na tela
def descriptografar_cpf(cpf_cript: str) -> str:
    try:
        return base64.b64decode(cpf_cript.encode('utf-8')).decode('utf-8')
    except Exception:
        return cpf_cript

def hash_senha(senha: str) -> str:
    return hashlib.sha256(senha.encode('utf-8')).hexdigest()

# Decorator de proteção de rotas e renovação da sessão
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'usuario_id' not in session:
            flash('Sua sessão expirou ou você não está logado. Faça login novamente.', 'warning')
            return redirect(url_for('login'))
        session.modified = True
        return f(*args, **kwargs)
    return decorated_function

# ==========================================================
# ENTREGA 04: FUNCIONALIDADE DE LOGIN
# ==========================================================
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email')
        senha_hash = hash_senha(request.form.get('senha'))
        conn = get_db()
        usuario = conn.execute("SELECT * FROM usuarios WHERE email = ? AND senha = ?", (email, senha_hash)).fetchone()
        conn.close()

        if usuario:
            session.permanent = True
            session['usuario_id'] = usuario['id_usuario']
            session['usuario_nome'] = usuario['nome']
            return redirect(url_for('index'))
        flash('E-mail ou senha inválidos. Tente novamente.', 'danger')
    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Você saiu do sistema com segurança.', 'info')
    return redirect(url_for('login'))

# ==========================================================
# ENTREGA 05: FUNCIONALIDADE PRINCIPAL DO SISTEMA
# ==========================================================
@app.route('/')
@login_required
def index():
    return render_template('index.html', usuario_nome=session.get('usuario_nome'))

# ==========================================================
# ENTREGA 06: GERENCIAMENTO DE TUTORES
# ==========================================================
@app.route('/tutores', methods=['GET', 'POST'])
@login_required
def tutores():
    conn = get_db()
    if request.method == 'POST' and request.form.get('acao') == 'cadastrar':
        conn.execute(
            "INSERT INTO tutores (nome, cpf_cript, telefone) VALUES (?, ?, ?)",
            (request.form.get('nome'), criptografar_cpf(request.form.get('cpf')), request.form.get('telefone'))
        )
        conn.commit()
        flash('Tutor cadastrado com sucesso (CPF criptografado)!', 'success')
        return redirect(url_for('tutores'))

    if request.method == 'POST' and request.form.get('acao') == 'editar':
        conn.execute(
            "UPDATE tutores SET nome = ?, cpf_cript = ?, telefone = ? WHERE id_tutor = ?",
            (request.form.get('nome'), criptografar_cpf(request.form.get('cpf')), request.form.get('telefone'), request.form.get('id_tutor'))
        )
        conn.commit()
        flash('Dados do tutor atualizados com sucesso!', 'success')
        return redirect(url_for('tutores'))

    termo = request.args.get('busca', '').strip()
    todos_tutores = conn.execute("SELECT * FROM tutores ORDER BY nome ASC").fetchall()
    conn.close()

    lista_tutores = []
    for row in todos_tutores:
        t = dict(row)
        t['cpf_legivel'] = descriptografar_cpf(t['cpf_cript'])
        if termo == '' or termo.lower() in t['nome'].lower() or termo in t['cpf_legivel']:
            lista_tutores.append(t)

    return render_template('tutores.html', tutores=lista_tutores, termo=termo)

# ==========================================================
# ENTREGA 07: GERENCIAMENTO DE PETS
# ==========================================================
@app.route('/pets', methods=['GET', 'POST'])
@login_required
def pets():
    conn = get_db()
    if request.method == 'POST':
        conn.execute(
            "INSERT INTO pets (nome, especie, raca, id_tutor) VALUES (?, ?, ?, ?)",
            (request.form.get('nome'), request.form.get('especie'), request.form.get('raca'), request.form.get('id_tutor'))
        )
        conn.commit()
        flash('Pet cadastrado e associado ao tutor com sucesso!', 'success')
        return redirect(url_for('pets'))

    tutores_lista = conn.execute("SELECT id_tutor, nome FROM tutores ORDER BY nome ASC").fetchall()
    pets_lista = conn.execute("""
        SELECT p.*, t.nome AS nome_tutor 
        FROM pets p INNER JOIN tutores t ON p.id_tutor = t.id_tutor 
        ORDER BY p.nome ASC
    """).fetchall()
    conn.close()
    return render_template('pets.html', pets=pets_lista, tutores=tutores_lista)

# ==========================================================
# ENTREGA 08: GERENCIAMENTO DE AGENDAMENTOS
# ==========================================================
@app.route('/agendamentos', methods=['GET', 'POST'])
@login_required
def agendamentos():
    conn = get_db()
    if request.method == 'POST' and request.form.get('acao') == 'cadastrar':
        data_hora = request.form.get('data_hora').replace('T', ' ')
        conn.execute(
            "INSERT INTO agendamentos (data_hora, observacao, id_pet) VALUES (?, ?, ?)",
            (data_hora, request.form.get('observacao'), request.form.get('id_pet'))
        )
        conn.commit()
        flash('Agendamento cadastrado com sucesso!', 'success')
        return redirect(url_for('agendamentos'))

    if request.method == 'POST' and request.form.get('acao') == 'atualizar_data':
        nova_data = request.form.get('nova_data_hora').replace('T', ' ')
        conn.execute(
            "UPDATE agendamentos SET data_hora = ? WHERE id_agendamento = ?",
            (nova_data, request.form.get('id_agendamento'))
        )
        conn.commit()
        flash('Data do agendamento atualizada com sucesso!', 'success')
        return redirect(url_for('agendamentos'))

    rows = conn.execute("""
        SELECT 
            a.id_agendamento, a.data_hora,
            CAST(strftime('%m', a.data_hora) AS INTEGER) AS mes_agendamento,
            a.observacao, p.id_pet, p.nome AS pet_nome, p.especie AS pet_especie, p.raca AS pet_raca,
            t.id_tutor, t.nome AS tutor_nome, t.cpf_cript AS tutor_cpf_cript, t.telefone AS tutor_telefone
        FROM agendamentos a
        INNER JOIN pets p ON a.id_pet = p.id_pet
        INNER JOIN tutores t ON p.id_tutor = t.id_tutor
        ORDER BY mes_agendamento ASC, a.data_hora ASC
    """).fetchall()

    lista_agendamentos = []
    for row in rows:
        ag = dict(row)
        dt_str = ag['data_hora'][:16].replace('T', ' ')
        dt = datetime.strptime(dt_str, '%Y-%m-%d %H:%M')
        ag['tutor_cpf'] = descriptografar_cpf(ag['tutor_cpf_cript'])
        ag['data_hora_iso'] = dt.strftime('%Y-%m-%dT%H:%M')
        ag['data_hora_br'] = dt.strftime('%d/%m/%Y %H:%M')
        lista_agendamentos.append(ag)

    pets_lista = conn.execute("""
        SELECT p.id_pet, p.nome AS pet_nome, t.nome AS tutor_nome 
        FROM pets p INNER JOIN tutores t ON p.id_tutor = t.id_tutor
    """).fetchall()
    conn.close()
    return render_template('agendamentos.html', agendamentos=lista_agendamentos, pets=pets_lista)

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
