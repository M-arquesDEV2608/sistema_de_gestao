let token = localStorage.getItem('token');

function verificarEstadoTela() {
    token = localStorage.getItem('token');
    if (token) {
        document.getElementById('tela-login').style.display = 'none';
        document.getElementById('tela-sistema').style.display = 'block';
        document.getElementById('nomeUsuario').textContent = localStorage.getItem('usuario_nome');
        document.getElementById('boasVindasNome').textContent = localStorage.getItem('usuario_nome');
        mostrarAba('inicio');
    } else {
        document.getElementById('tela-login').style.display = 'block';
        document.getElementById('tela-sistema').style.display = 'none';
    }
}

function mostrarMensagem(texto) {
    const el = document.getElementById('alerta');
    el.textContent = texto;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 4000);
}

async function apiFetch(url, options = {}) {
    options.headers = { ...options.headers, 'Authorization': token, 'Content-Type': 'application/json' };
    const res = await fetch(url, options);
    if (res.status === 401) {
        alert('Sua sessão expirou! Faça login novamente.');
        localStorage.clear();
        verificarEstadoTela();
        return null;
    }
    return res.json();
}

document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const erroEl = document.getElementById('erro-login');

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
    });
    const data = await res.json();
    if (res.ok) {
        erroEl.style.display = 'none';
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario_nome', data.nome);
        verificarEstadoTela();
    } else {
        erroEl.textContent = data.erro;
        erroEl.style.display = 'block';
    }
});

async function sair() {
    await apiFetch('/api/logout', { method: 'POST' });
    localStorage.clear();
    verificarEstadoTela();
}

function mostrarAba(aba) {
    document.querySelectorAll('.aba').forEach(s => s.style.display = 'none');
    document.getElementById('aba-' + aba).style.display = 'block';
    if (aba === 'tutores') carregarTutores();
    if (aba === 'pets') carregarPets();
    if (aba === 'agendamentos') carregarAgendamentos();
}

async function carregarTutores() {
    const busca = document.getElementById('termoBusca').value;
    const tutores = await apiFetch('/api/tutores?busca=' + encodeURIComponent(busca));
    if (!tutores) return;
    document.getElementById('tabelaTutores').innerHTML = tutores.map(t => `
        <tr>
            <td>${t.id_tutor}</td>
            <td><input id="nome-${t.id_tutor}" value="${t.nome}"></td>
            <td><input id="cpf-${t.id_tutor}" value="${t.cpf}"></td>
            <td><small>${t.cpf_cript}</small></td>
            <td><input id="tel-${t.id_tutor}" value="${t.telefone}"></td>
            <td><button class="btn-edit" onclick="editarTutor(${t.id_tutor})">Salvar</button></td>
        </tr>
    `).join('');
}

document.getElementById('formTutor').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await apiFetch('/api/tutores', {
        method: 'POST',
        body: JSON.stringify({
            nome: document.getElementById('tutorNome').value,
            cpf: document.getElementById('tutorCpf').value,
            telefone: document.getElementById('tutorTel').value
        })
    });
    if (res) {
        e.target.reset();
        mostrarMensagem(res.mensagem);
        carregarTutores();
    }
});

async function editarTutor(id) {
    const res = await apiFetch('/api/tutores/' + id, {
        method: 'PUT',
        body: JSON.stringify({
            nome: document.getElementById('nome-' + id).value,
            cpf: document.getElementById('cpf-' + id).value,
            telefone: document.getElementById('tel-' + id).value
        })
    });
    if (res) {
        mostrarMensagem(res.mensagem);
        carregarTutores();
    }
}

async function carregarPets() {
    const tutores = await apiFetch('/api/tutores');
    const pets = await apiFetch('/api/pets');
    if (!tutores || !pets) return;

    document.getElementById('petTutor').innerHTML = '<option value="">-- Selecione o Tutor --</option>' +
        tutores.map(t => `<option value="${t.id_tutor}">${t.nome}</option>`).join('');

    document.getElementById('tabelaPets').innerHTML = pets.map(p => `
        <tr>
            <td>${p.id_pet}</td>
            <td>${p.nome}</td>
            <td>${p.especie}</td>
            <td>${p.raca}</td>
            <td>${p.nome_tutor}</td>
        </tr>
    `).join('');
}

document.getElementById('formPet').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await apiFetch('/api/pets', {
        method: 'POST',
        body: JSON.stringify({
            nome: document.getElementById('petNome').value,
            especie: document.getElementById('petEspecie').value,
            raca: document.getElementById('petRaca').value,
            id_tutor: document.getElementById('petTutor').value
        })
    });
    if (res) {
        e.target.reset();
        mostrarMensagem(res.mensagem);
        carregarPets();
    }
});

async function carregarAgendamentos() {
    const pets = await apiFetch('/api/pets');
    const ags = await apiFetch('/api/agendamentos');
    if (!pets || !ags) return;

    document.getElementById('agPet').innerHTML = '<option value="">-- Selecione o Pet (Tutor) --</option>' +
        pets.map(p => `<option value="${p.id_pet}">${p.nome} (Tutor: ${p.nome_tutor})</option>`).join('');

    document.getElementById('tabelaAgendamentos').innerHTML = ags.map(a => {
        const iso = a.data_hora.replace(' ', 'T').slice(0, 16);
        return `
        <tr>
            <td><strong>Mês ${String(a.mes_agendamento).padStart(2, '0')}</strong></td>
            <td>${a.data_hora}</td>
            <td><strong>${a.pet_nome}</strong><br>${a.pet_especie} - ${a.pet_raca}</td>
            <td><strong>${a.tutor_nome}</strong><br>CPF: ${a.tutor_cpf} | Tel: ${a.tutor_telefone}</td>
            <td>${a.observacao}</td>
            <td>
                <input type="datetime-local" id="data-${a.id_agendamento}" value="${iso}">
                <button class="btn-edit" onclick="atualizarData(${a.id_agendamento})">Atualizar</button>
            </td>
        </tr>`;
    }).join('');
}

document.getElementById('formAgendamento').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await apiFetch('/api/agendamentos', {
        method: 'POST',
        body: JSON.stringify({
            id_pet: document.getElementById('agPet').value,
            data_hora: document.getElementById('agData').value,
            observacao: document.getElementById('agObs').value
        })
    });
    if (res) {
        e.target.reset();
        mostrarMensagem(res.mensagem);
        carregarAgendamentos();
    }
});

async function atualizarData(id) {
    const novaData = document.getElementById('data-' + id).value;
    const res = await apiFetch('/api/agendamentos/' + id, {
        method: 'PUT',
        body: JSON.stringify({ data_hora: novaData })
    });
    if (res) {
        mostrarMensagem(res.mensagem);
        carregarAgendamentos();
    }
}

verificarEstadoTela();
