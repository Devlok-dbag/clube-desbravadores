// ======================================================
// SISTEMA DE CLUBE DE DESBRAVADORES
// Versão final: Admin + Liderança + Conselheiro + Pais
// + Documentos Anexados + Progresso Interativo (Conselheiro)
// ======================================================

function getDB(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); }
    catch (e) { return []; }
}
function setDB(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}
function formatarData(iso) {
    if (!iso) return "-";
    const p = iso.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
}

const REQUISITOS_POR_CLASSE = {
    "Amigo": ["Memorizar o Voto e a Lei do Desbravador","Ler o livro do Clube","Conhecer a história do movimento","Fazer uma caminhada de 5 km","Participar de 1 acampamento","Saber primeiros socorros básicos","Cumprir 1 especialidade","Ter 70% de presença nas reuniões"],
    "Companheiro": ["Memorizar o Hino dos Desbravadores","Ler mais 2 livros","Fazer uma caminhada de 10 km","Participar de 2 acampamentos","Cumprir 2 especialidades","Saber fazer um nó direito","Conhecer a Bíblia (10 histórias)","Ter 75% de presença nas reuniões"],
    "Pesquisador": ["Estudar a Bíblia diariamente por 30 dias","Ler mais 3 livros","Fazer uma caminhada de 15 km","Participar de 3 acampamentos","Cumprir 3 especialidades","Apresentar um projeto de serviço comunitário","Saber 5 nós diferentes","Ter 80% de presença nas reuniões"],
    "Pioneiro": ["Ler mais 4 livros","Fazer uma caminhada de 20 km","Participar de 4 acampamentos","Cumprir 4 especialidades","Liderar uma atividade em equipe","Saber fazer fogo sem fósforos","Conhecer o sistema de patrulhas","Ter 80% de presença nas reuniões"],
    "Excursionista": ["Ler mais 5 livros","Fazer uma caminhada de 25 km","Participar de 5 acampamentos","Cumprir 5 especialidades","Ensinar uma especialidade para os mais novos","Saber construir um abrigo","Participar de um projeto missionário","Ter 85% de presença nas reuniões"],
    "Guia": ["Ler mais 6 livros","Fazer uma caminhada de 30 km","Participar de 6 acampamentos","Cumprir 6 especialidades","Liderar uma unidade por 6 meses","Organizar um acampamento","Apresentar o plano de desenvolvimento pessoal","Ter 90% de presença nas reuniões"]
};

// ======================================================
// INICIALIZAÇÃO
// ======================================================
function inicializar() {
    const usuariosAtuais = getDB("usuarios");
    const necessarios = [
        { email: "admin@clube.com", senha: "123456", tipo: "admin", nome: "Administrador" },
        { email: "lider@clube.com", senha: "123456", tipo: "lideranca", nome: "Líder Teste" },
        { email: "conselheiro@clube.com", senha: "123456", tipo: "conselheiro", nome: "Conselheiro Teste", unidade: "Jovens" },
        { email: "pai@email.com", senha: "123456", tipo: "pai", desbravadorId: 1 }
    ];
    let alterou = false;
    necessarios.forEach(u => {
        if (!usuariosAtuais.find(x => x.email === u.email)) {
            usuariosAtuais.push(u);
            alterou = true;
        }
    });
    if (alterou) setDB("usuarios", usuariosAtuais);

    if (!localStorage.getItem("desbravadores")) {
        setDB("desbravadores", [{
            id: 1, nome: "João Pedro Souza", nascimento: "2011-05-15",
            classe: "Amigo", unidade: "Jovens", nomePai: "Carlos Silva",
            telefonePai: "(11) 99999-9999", emailPai: "pai@email.com",
            senhaPai: "123456", validadeFicha: "2026-12-31", validadeSeguro: "2025-03-31"
        }]);
    }
    if (!localStorage.getItem("presencas")) setDB("presencas", []);
    if (!localStorage.getItem("eventos")) {
        setDB("eventos", [{ id: 1, data: new Date().toISOString().split("T")[0], titulo: "Reunião Regular", local: "Sede" }]);
    }
    if (!localStorage.getItem("progressos")) setDB("progressos", {});
    if (!localStorage.getItem("avisos")) {
        setDB("avisos", [{ id: 1, titulo: "Acampamento Distrital", data: new Date().toISOString().split("T")[0], texto: "Não esqueçam a autorização e a ficha médica!", autor: "Administrador" }]);
    }
    if (!localStorage.getItem("lideranca")) {
        setDB("lideranca", [{ id: 1, nome: "Líder Teste", cargo: "Conselheiro", unidade: "Jovens", telefone: "(11) 98888-8888", email: "lider@clube.com", status: "Ativo" }]);
    }
    if (!localStorage.getItem("documentos")) setDB("documentos", []);
}
inicializar();

// ======================================================
// PROTEÇÃO DE ROTA
// ======================================================
function protegerPagina(tipoEsperado) {
    let sessao = null;
    try { sessao = JSON.parse(localStorage.getItem("sessao") || "null"); } catch (e) {}
    if (!sessao || sessao.tipo !== tipoEsperado) {
        window.location.href = "index.html";
        return null;
    }
    return sessao;
}

// ======================================================
// LOGIN — sempre pede login
// ======================================================
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    localStorage.removeItem("sessao");
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const senha = document.getElementById("senha").value;
        const usuarios = getDB("usuarios");
        const user = usuarios.find(u => u.email.toLowerCase() === email && u.senha === senha);
        if (!user) {
            alert("❌ E-mail ou senha incorretos!\n\nAdmin: admin@clube.com / 123456\nLiderança: lider@clube.com / 123456\nConselheiro: conselheiro@clube.com / 123456\nPai: pai@email.com / 123456");
            return;
        }
        localStorage.setItem("sessao", JSON.stringify(user));
        if (user.tipo === "admin") window.location.href = "admin.html";
        else if (user.tipo === "lideranca") window.location.href = "lideranca.html";
        else if (user.tipo === "conselheiro") window.location.href = "conselheiro.html";
        else window.location.href = "pais.html";
    });
}

// ======================================================
// LOGOUT + MENU MOBILE
// ======================================================
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        localStorage.removeItem("sessao");
        window.location.href = "index.html";
    });
}
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", function() {
        document.getElementById("sidebar").classList.toggle("open");
    });
}
function irParaCadastro() {
    const btn = document.querySelector('.nav-item[data-tab="cadastro"]');
    if (btn) btn.click();
}
function irParaAbaPais(tab) {
    const btn = document.querySelector('.nav-item[data-tab="' + tab + '"]');
    if (btn) btn.click();
}

// ======================================================
// PAINEL ADMIN
// ======================================================
if (document.body.dataset.page === "admin") {
    protegerPagina("admin");
    const userNameEl = document.getElementById("userName");
    if (userNameEl) userNameEl.textContent = "Administrador";

    const navItems = document.querySelectorAll(".sidebar .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", function() {
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
            const tab = item.dataset.tab;
            const sec = document.getElementById("tab-" + tab);
            if (sec) sec.classList.add("active");
            const pt = document.getElementById("pageTitle");
            if (pt) pt.textContent = item.dataset.title || "Painel Administrativo";
            const sb = document.getElementById("sidebar");
            if (sb) sb.classList.remove("open");

            if (tab === "dashboard") renderDashboard();
            if (tab === "lista") { popularFiltros(); renderTabela(); }
            if (tab === "presenca") renderHistoricoPresencas();
            if (tab === "calendario") renderCalendario();
            if (tab === "progresso") renderAdminProgresso();
            if (tab === "avisos") renderAvisos();
            if (tab === "ranking") renderRanking();
            if (tab === "documentos") { renderDocumentos(); renderDocsAnexados(); }
            if (tab === "clube") preencherFormularioClube();
            if (tab === "lideranca") renderLideranca();
            if (tab === "geral") renderGeralLideranca();
            if (tab === "conselheiros") renderConselheiros();
        });
    });

    // ==================== DASHBOARD ====================
    function renderDashboard() {
        const desbravadores = getDB("desbravadores");
        const presencas = getDB("presencas");
        const eventos = getDB("eventos");
        const hoje = new Date().toISOString().split("T")[0];
        const el1 = document.getElementById("totalDesbravadores");
        const el2 = document.getElementById("totalPresencas");
        const el3 = document.getElementById("totalEventos");
        if (el1) el1.textContent = desbravadores.length;
        if (el2) el2.textContent = presencas.length;
        if (el3) el3.textContent = eventos.length;

        let alertas = 0;
        const limite = new Date(); limite.setDate(limite.getDate() + 30);
        const limiteStr = limite.toISOString().split("T")[0];
        desbravadores.forEach(d => {
            if (d.validadeFicha && d.validadeFicha < hoje) alertas++;
            if (d.validadeSeguro && d.validadeSeguro < hoje) alertas++;
        });
        const el4 = document.getElementById("totalAlertas");
        if (el4) el4.textContent = alertas;

        const futuros = eventos.filter(e => e.data >= hoje).sort((a,b) => a.data.localeCompare(b.data)).slice(0, 5);
        const divProx = document.getElementById("dashboardProximosEventos");
        if (divProx) {
            divProx.innerHTML = futuros.length
                ? futuros.map(e => `<div class="historico-item"><span><strong>${formatarData(e.data)}</strong> — ${e.titulo}${e.local ? ' ('+e.local+')' : ''}</span><span class="badge badge-presente">Evento</span></div>`).join("")
                : '<p class="muted">Nenhum evento futuro.</p>';
        }

        const alertasLista = [];
        desbravadores.forEach(d => {
            if (d.validadeFicha && d.validadeFicha < hoje) alertasLista.push(`⚠️ <strong>${d.nome}</strong> — Ficha médica vencida em ${formatarData(d.validadeFicha)}`);
            if (d.validadeSeguro && d.validadeSeguro < hoje) alertasLista.push(`⚠️ <strong>${d.nome}</strong> — Seguro vencido em ${formatarData(d.validadeSeguro)}`);
            if (d.validadeFicha && d.validadeFicha >= hoje && d.validadeFicha <= limiteStr) alertasLista.push(`🟡 <strong>${d.nome}</strong> — Ficha médica vence em ${formatarData(d.validadeFicha)}`);
            if (d.validadeSeguro && d.validadeSeguro >= hoje && d.validadeSeguro <= limiteStr) alertasLista.push(`🟡 <strong>${d.nome}</strong> — Seguro vence em ${formatarData(d.validadeSeguro)}`);
        });
        const divAlertas = document.getElementById("dashboardAlertas");
        if (divAlertas) {
            divAlertas.innerHTML = alertasLista.length
                ? alertasLista.map(a => `<div class="historico-item">${a}</div>`).join("")
                : '<p style="color:#16a34a;font-weight:600;">✅ Todos os documentos estão em dia!</p>';
        }
    }

    // ==================== CADASTRO ====================
    const formCadastroEl = document.getElementById("formCadastro");
    if (formCadastroEl) {
        formCadastroEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const desbravadores = getDB("desbravadores");
            const usuarios = getDB("usuarios");
            const emailPai = document.getElementById("emailPai").value.trim().toLowerCase();
            if (usuarios.find(u => u.email.toLowerCase() === emailPai)) {
                alert("❌ Já existe um usuário com este e-mail!"); return;
            }
            const novoId = desbravadores.length ? Math.max(...desbravadores.map(d => d.id)) + 1 : 1;
            const novo = {
                id: novoId,
                nome: document.getElementById("nome").value.trim(),
                nascimento: document.getElementById("nascimento").value,
                classe: document.getElementById("classe").value.trim(),
                unidade: document.getElementById("unidade").value.trim(),
                nomePai: document.getElementById("nomePai").value.trim(),
                telefonePai: document.getElementById("telefonePai").value.trim(),
                emailPai: emailPai,
                senhaPai: document.getElementById("senhaPai").value,
                validadeFicha: document.getElementById("validadeFicha").value,
                validadeSeguro: document.getElementById("validadeSeguro").value
            };
            desbravadores.push(novo); setDB("desbravadores", desbravadores);
            usuarios.push({ email: emailPai, senha: novo.senhaPai, tipo: "pai", desbravadorId: novoId });
            setDB("usuarios", usuarios);
            alert("✅ Desbravador cadastrado!\n\nLogin do responsável:\nE-mail: " + emailPai + "\nSenha: " + novo.senhaPai);
            this.reset();
        });
    }

    // ==================== LISTA ====================
    function popularFiltros() {
        const desbravadores = getDB("desbravadores");
        const unidades = [...new Set(desbravadores.map(d => d.unidade))];
        const classes = [...new Set(desbravadores.map(d => d.classe))];
        const fu = document.getElementById("filtroUnidade");
        const fc = document.getElementById("filtroClasse");
        if (fu) fu.innerHTML = '<option value="">Todas as unidades</option>' + unidades.map(u => `<option value="${u}">${u}</option>`).join("");
        if (fc) fc.innerHTML = '<option value="">Todas as classes</option>' + classes.map(c => `<option value="${c}">${c}</option>`).join("");
    }
    function renderTabela() {
        const buscaEl = document.getElementById("busca");
        const unidadeEl = document.getElementById("filtroUnidade");
        const classeEl = document.getElementById("filtroClasse");
        if (!buscaEl || !unidadeEl || !classeEl) return;
        const filtro = buscaEl.value.toLowerCase();
        const unidade = unidadeEl.value;
        const classe = classeEl.value;
        const lista = getDB("desbravadores").filter(d =>
            d.nome.toLowerCase().includes(filtro) &&
            (!unidade || d.unidade === unidade) &&
            (!classe || d.classe === classe)
        );
        const tbody = document.getElementById("tabelaDesbravadores");
        if (!tbody) return;
        tbody.innerHTML = lista.length
            ? lista.map(d => `<tr>
                <td><strong>${d.nome}</strong></td>
                <td>${d.unidade}</td>
                <td>${d.classe}</td>
                <td>${formatarData(d.nascimento)}</td>
                <td>${d.nomePai || "-"}<br><small class="muted">${d.emailPai}</small></td>
                <td><span class="badge-active">Ativo</span></td>
                <td class="action-icons"><button class="delete" onclick="excluirDesbravador(${d.id})" title="Excluir">🗑️</button></td>
            </tr>`).join("")
            : '<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:20px;">Nenhum desbravador encontrado.</td></tr>';
    }
    ["busca","filtroUnidade","filtroClasse"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("input", renderTabela);
    });
    window.excluirDesbravador = function(id) {
        if (!confirm("Excluir este desbravador?")) return;
        const lista = getDB("desbravadores");
        const alvo = lista.find(d => d.id === id);
        setDB("desbravadores", lista.filter(d => d.id !== id));
        if (alvo) {
            setDB("usuarios", getDB("usuarios").filter(u => u.email !== alvo.emailPai));
            setDB("presencas", getDB("presencas").map(p => ({ data: p.data, presentes: p.presentes.filter(pid => pid !== id) })));
        }
        renderTabela();
    };

    // ==================== PRESENÇA ====================
    let dataAtualPresenca = null;
    const carregarPresencaEl = document.getElementById("carregarPresenca");
    if (carregarPresencaEl) {
        carregarPresencaEl.addEventListener("click", function() {
            dataAtualPresenca = document.getElementById("dataPresenca").value;
            if (!dataAtualPresenca) { alert("Escolha uma data!"); return; }
            renderListaPresenca();
        });
    }
    function renderListaPresenca() {
        const container = document.getElementById("listaPresenca");
        const btnSalvar = document.getElementById("salvarPresenca");
        if (!container || !btnSalvar) return;
        const desbravadores = getDB("desbravadores");
        const registro = getDB("presencas").find(p => p.data === dataAtualPresenca);
        const presentes = registro ? registro.presentes : [];
        if (!desbravadores.length) { container.innerHTML = '<p class="muted">Cadastre desbravadores primeiro.</p>'; btnSalvar.style.display = "none"; return; }
        container.innerHTML = desbravadores.map(d =>
            `<label class="lista-presenca-item ${presentes.includes(d.id) ? 'presente' : ''}">
                <input type="checkbox" data-id="${d.id}" ${presentes.includes(d.id) ? 'checked' : ''}>
                <strong>${d.nome}</strong> — ${d.unidade} (${d.classe})
            </label>`).join("");
        btnSalvar.style.display = "inline-flex";
        container.querySelectorAll("input[type=checkbox]").forEach(cb => {
            cb.addEventListener("change", () => cb.parentElement.classList.toggle("presente", cb.checked));
        });
    }
    const salvarPresencaEl = document.getElementById("salvarPresenca");
    if (salvarPresencaEl) {
        salvarPresencaEl.addEventListener("click", function() {
            if (!dataAtualPresenca) return;
            const checks = document.querySelectorAll("#listaPresenca input[type=checkbox]");
            const presentes = [...checks].filter(c => c.checked).map(c => Number(c.dataset.id));
            const presencas = getDB("presencas").filter(p => p.data !== dataAtualPresenca);
            presencas.push({ data: dataAtualPresenca, presentes });
            setDB("presencas", presencas);
            alert(`✅ Presença de ${formatarData(dataAtualPresenca)} salva! (${presentes.length} presentes)`);
            renderHistoricoPresencas();
        });
    }
    function renderHistoricoPresencas() {
        const container = document.getElementById("historicoPresencas");
        if (!container) return;
        const presencas = getDB("presencas").sort((a,b) => b.data.localeCompare(a.data));
        const desbravadores = getDB("desbravadores");
        container.innerHTML = presencas.length
            ? presencas.map(p => `<div class="historico-item"><span><strong>${formatarData(p.data)}</strong></span><span>${p.presentes.length} de ${desbravadores.length} presentes</span></div>`).join("")
            : '<p class="muted">Nenhuma presença registrada.</p>';
    }

    // ==================== CALENDÁRIO ====================
    let anoAtual = new Date().getFullYear();
    let mesAtual = new Date().getMonth();
    function renderCalendario() {
        const container = document.getElementById("calendario");
        if (!container) return;
        const titulo = document.getElementById("mesAtual");
        if (!titulo) return;
        const nomesMeses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
        titulo.textContent = `${nomesMeses[mesAtual]} ${anoAtual}`;
        const primeiroDia = new Date(anoAtual, mesAtual, 1).getDay();
        const diasNoMes = new Date(anoAtual, mesAtual + 1, 0).getDate();
        const eventos = getDB("eventos");
        let html = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d => `<div class="dia-semana">${d}</div>`).join("");
        for (let i = 0; i < primeiroDia; i++) html += '<div class="dia vazio"></div>';
        const agora = new Date();
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const dataStr = `${anoAtual}-${String(mesAtual+1).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
            const evsDia = eventos.filter(e => e.data === dataStr);
            const isHoje = agora.getFullYear() === anoAtual && agora.getMonth() === mesAtual && agora.getDate() === dia;
            html += `<div class="dia ${isHoje ? 'hoje' : ''}"><div class="numero">${dia}</div>${evsDia.map(e => `<div class="evento" title="${e.titulo}">${e.titulo}</div>`).join("")}</div>`;
        }
        container.innerHTML = html;
        renderListaEventos();
    }
    function renderListaEventos() {
        const container = document.getElementById("listaEventos");
        if (!container) return;
        const eventos = getDB("eventos").sort((a,b) => a.data.localeCompare(b.data));
        container.innerHTML = "<h3 style='margin:15px 0;'>Eventos cadastrados</h3>" +
            (eventos.map(e => `<div class="evento-item"><div><strong>${formatarData(e.data)}</strong> — ${e.titulo} ${e.local ? `(${e.local})` : ""}</div><button class="btn-delete-evento" onclick="excluirEvento(${e.id})">Excluir</button></div>`).join("") || '<p class="muted">Nenhum evento cadastrado.</p>');
    }
    const maEl = document.getElementById("mesAnterior");
    if (maEl) maEl.addEventListener("click", () => { mesAtual--; if (mesAtual < 0) { mesAtual = 11; anoAtual--; } renderCalendario(); });
    const pmEl = document.getElementById("proximoMes");
    if (pmEl) pmEl.addEventListener("click", () => { mesAtual++; if (mesAtual > 11) { mesAtual = 0; anoAtual++; } renderCalendario(); });
    const formEventoEl = document.getElementById("formEvento");
    if (formEventoEl) {
        formEventoEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const eventos = getDB("eventos");
            const novoId = eventos.length ? Math.max(...eventos.map(ev => ev.id)) + 1 : 1;
            eventos.push({ id: novoId, data: document.getElementById("dataEvento").value, titulo: document.getElementById("tituloEvento").value.trim(), local: document.getElementById("localEvento").value.trim() });
            setDB("eventos", eventos); this.reset(); renderCalendario();
        });
    }
    window.excluirEvento = function(id) {
        if (!confirm("Excluir este evento?")) return;
        setDB("eventos", getDB("eventos").filter(e => e.id !== id));
        renderCalendario();
    };

    // ==================== PROGRESSO (Admin) ====================
    function renderAdminProgresso() {
        const select = document.getElementById("selectDesbravadorProgresso");
        if (!select) return;
        const desbravadores = getDB("desbravadores");
        select.innerHTML = desbravadores.map(d => `<option value="${d.id}">${d.nome} — ${d.classe}</option>`).join("") || '<option>Nenhum desbravador cadastrado</option>';
        select.onchange = () => renderListaProgresso(Number(select.value));
        if (desbravadores.length) renderListaProgresso(desbravadores[0].id);
    }
    function renderListaProgresso(id) {
        const container = document.getElementById("listaProgressoAdmin");
        if (!container) return;
        const desbravador = getDB("desbravadores").find(d => d.id === id);
        if (!desbravador) { container.innerHTML = ""; return; }
        const requisitos = REQUISITOS_POR_CLASSE[desbravador.classe] || [];
        const concluidos = getDB("progressos")[String(id)] || [];
        container.innerHTML = requisitos.map((req, i) =>
            `<label class="lista-presenca-item ${concluidos.includes(i) ? 'presente' : ''}">
                <input type="checkbox" data-idx="${i}" ${concluidos.includes(i) ? 'checked' : ''}>
                <span>${req}</span></label>`).join("");
        container.querySelectorAll("input[type=checkbox]").forEach(cb => {
            cb.addEventListener("change", function() {
                const p = getDB("progressos");
                let lista = p[String(id)] || [];
                const idx = Number(cb.dataset.idx);
                if (cb.checked) { if (!lista.includes(idx)) lista.push(idx); }
                else lista = lista.filter(x => x !== idx);
                p[String(id)] = lista; setDB("progressos", p);
                cb.parentElement.classList.toggle("presente", cb.checked);
            });
        });
    }

    // ==================== AVISOS ====================
    const formAvisoEl = document.getElementById("formAviso");
    if (formAvisoEl) {
        formAvisoEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const avisos = getDB("avisos");
            const novoId = avisos.length ? Math.max(...avisos.map(a => a.id)) + 1 : 1;
            avisos.push({ id: novoId, titulo: document.getElementById("tituloAviso").value.trim(), data: document.getElementById("dataAviso").value, texto: document.getElementById("textoAviso").value.trim(), autor: "Administrador" });
            setDB("avisos", avisos); this.reset(); renderAvisos();
        });
    }
    function renderAvisos() {
        const container = document.getElementById("listaAvisos");
        if (!container) return;
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = avisos.length
            ? avisos.map(a => `<div class="aviso-item"><h4>${a.titulo}</h4><div class="aviso-data">📅 ${formatarData(a.data)}${a.autor ? ' • por ' + a.autor : ''}</div><p>${a.texto}</p><button class="btn-delete" onclick="excluirAviso(${a.id})">Excluir</button></div>`).join("")
            : '<p class="muted">Nenhum aviso publicado.</p>';
    }
    window.excluirAviso = function(id) {
        if (!confirm("Excluir este aviso?")) return;
        setDB("avisos", getDB("avisos").filter(a => a.id !== id));
        renderAvisos();
    };

    // ==================== RANKING ====================
    function renderRanking() {
        const container = document.getElementById("rankingUnidades");
        if (!container) return;
        const desbravadores = getDB("desbravadores");
        const presencas = getDB("presencas");
        const progressos = getDB("progressos");
        const unidades = {};
        desbravadores.forEach(d => {
            if (!unidades[d.unidade]) unidades[d.unidade] = { membros: 0, presencas: 0, requisitos: 0, totalReq: 0 };
            unidades[d.unidade].membros++;
            unidades[d.unidade].presencas += presencas.filter(p => p.presentes.includes(d.id)).length;
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            unidades[d.unidade].requisitos += (progressos[String(d.id)] || []).length;
            unidades[d.unidade].totalReq += req.length;
        });
        const ranking = Object.entries(unidades).map(([nome, dados]) => {
            const percPresenca = dados.membros > 0 && presencas.length > 0 ? (dados.presencas / (dados.membros * presencas.length)) * 100 : 0;
            const percProgresso = dados.totalReq > 0 ? (dados.requisitos / dados.totalReq) * 100 : 0;
            const pontuacao = (percPresenca + percProgresso) / 2;
            return { nome, ...dados, pontuacao, percPresenca, percProgresso };
        }).sort((a,b) => b.pontuacao - a.pontuacao);
        container.innerHTML = ranking.length
            ? ranking.map((u, i) => `<div class="ranking-item"><div class="ranking-posicao">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i+1)+"º"}</div><div class="ranking-info"><h4>${u.nome}</h4><p>${u.membros} membros • ${Math.round(u.percPresenca)}% presença • ${Math.round(u.percProgresso)}% progresso</p></div><div class="ranking-barra"><div class="ranking-barra-fill" style="width:${u.pontuacao}%;"></div></div><div style="margin-left:12px;font-weight:800;color:#0b1120;">${Math.round(u.pontuacao)}</div></div>`).join("")
            : '<p class="muted">Cadastre desbravadores para ver o ranking.</p>';
    }

    // ==================== DOCUMENTOS ====================
    function renderDocumentos() {
        const container = document.getElementById("listaDocumentos");
        const filtroEl = document.getElementById("filtroDocumento");
        if (!container || !filtroEl) return;
        const filtro = filtroEl.value;
        const hoje = new Date().toISOString().split("T")[0];
        const limite = new Date(); limite.setDate(limite.getDate() + 30);
        const limiteStr = limite.toISOString().split("T")[0];
        const desbravadores = getDB("desbravadores").filter(d => {
            if (filtro === "todos") return true;
            if (filtro === "fichaVencida") return d.validadeFicha && d.validadeFicha < hoje;
            if (filtro === "fichaVencendo") return d.validadeFicha && d.validadeFicha >= hoje && d.validadeFicha <= limiteStr;
            if (filtro === "seguroVencido") return d.validadeSeguro && d.validadeSeguro < hoje;
            if (filtro === "seguroVencendo") return d.validadeSeguro && d.validadeSeguro >= hoje && d.validadeSeguro <= limiteStr;
            return true;
        });
        function statusBadge(data) {
            if (!data) return '<span class="status-vencido">Não informado</span>';
            if (data < hoje) return `<span class="status-vencido">Vencido (${formatarData(data)})</span>`;
            if (data <= limiteStr) return `<span class="status-vencendo">Vence em ${formatarData(data)}</span>`;
            return `<span class="status-ok">Válido até ${formatarData(data)}</span>`;
        }
        container.innerHTML = desbravadores.length
            ? `<table><thead><tr><th>Nome</th><th>Unidade</th><th>Ficha Médica</th><th>Seguro</th></tr></thead><tbody>${desbravadores.map(d => `<tr><td>${d.nome}</td><td>${d.unidade}</td><td>${statusBadge(d.validadeFicha)}</td><td>${statusBadge(d.validadeSeguro)}</td></tr>`).join("")}</tbody></table>`
            : '<p class="muted">Nenhum documento no filtro selecionado.</p>';
    }
    const filtroDocEl = document.getElementById("filtroDocumento");
    if (filtroDocEl) filtroDocEl.addEventListener("change", renderDocumentos);

    // ==================== DOCUMENTOS ANEXADOS ====================
    function getDocumentos() { return getDB("documentos"); }
    function setDocumentos(lista) { setDB("documentos", lista); }
    function renderDocsAnexados() {
        const container = document.getElementById("listaDocsAnexados");
        if (!container) return;
        const docs = getDocumentos().sort((a,b) => (b.dataUpload || "").localeCompare(a.dataUpload || ""));
        const desbravadores = getDB("desbravadores");
        if (!docs.length) {
            container.innerHTML = '<p class="muted">Nenhum documento anexado ainda.</p>';
            return;
        }
        container.innerHTML = docs.map(d => {
            const desb = desbravadores.find(x => x.id === d.desbravadorId);
            const nomeDesb = desb ? desb.nome : "Desbravador removido";
            const validade = d.validade ? ` • Válido até ${formatarData(d.validade)}` : "";
            const obs = d.obs ? ` • ${d.obs}` : "";
            const icon = d.arquivo ? "📎" : (d.link ? "🔗" : "📄");
            const acao = d.arquivo
                ? `<a href="${d.arquivo}" target="_blank">Abrir</a>`
                : (d.link ? `<a href="${d.link}" target="_blank">Abrir link</a>` : "");
            return `<div class="doc-item">
                <div class="doc-icon">${icon}</div>
                <div class="doc-info">
                    <h4>${d.tipo} — ${nomeDesb}</h4>
                    <p>Enviado em ${formatarData(d.dataUpload)}${validade}${obs}</p>
                </div>
                <div class="doc-actions">
                    ${acao}
                    <button onclick="excluirDocumento(${d.id})">Excluir</button>
                </div>
            </div>`;
        }).join("");
    }
    window.abrirFormDocumento = function() {
        const card = document.getElementById("formDocumentoCard");
        if (card) card.style.display = "block";
        const tit = document.getElementById("formDocumentoTitulo");
        if (tit) tit.textContent = "Adicionar Documento";
        const form = document.getElementById("formDocumento");
        if (form) form.reset();
        const idEl = document.getElementById("documentoId");
        if (idEl) idEl.value = "";
        const select = document.getElementById("docDesbravadorId");
        const desbravadores = getDB("desbravadores");
        if (select) {
            select.innerHTML = desbravadores.map(d => `<option value="${d.id}">${d.nome} — ${d.unidade}</option>`).join("")
                || '<option value="">Nenhum desbravador cadastrado</option>';
        }
    };
    window.fecharFormDocumento = function() {
        const card = document.getElementById("formDocumentoCard");
        if (card) card.style.display = "none";
    };
    const formDocumentoEl = document.getElementById("formDocumento");
    if (formDocumentoEl) {
        formDocumentoEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const desbId = Number(document.getElementById("docDesbravadorId").value);
            const tipo = document.getElementById("docTipo").value;
            const validade = document.getElementById("docValidade").value;
            const link = document.getElementById("docLink").value.trim();
            const obs = document.getElementById("docObs").value.trim();
            const fileInput = document.getElementById("docArquivo");
            if (!desbId) { alert("Selecione um desbravador!"); return; }
            if (!fileInput.files.length && !link) {
                alert("Envie um arquivo OU cole um link do documento."); return;
            }
            const salvar = (arquivoDataUrl) => {
                const docs = getDocumentos();
                const novoId = docs.length ? Math.max(...docs.map(d => d.id)) + 1 : 1;
                docs.push({
                    id: novoId, desbravadorId: desbId, tipo, validade, link, obs,
                    arquivo: arquivoDataUrl || "",
                    dataUpload: new Date().toISOString().split("T")[0]
                });
                setDocumentos(docs);
                alert("✅ Documento salvo!");
                fecharFormDocumento();
                renderDocsAnexados();
            };
            if (fileInput.files.length) {
                const file = fileInput.files[0];
                if (file.size > 2 * 1024 * 1024) { alert("❌ Arquivo muito grande! Máximo 2 MB."); return; }
                const reader = new FileReader();
                reader.onload = function(ev) { salvar(ev.target.result); };
                reader.readAsDataURL(file);
            } else {
                salvar("");
            }
        });
    }
    window.excluirDocumento = function(id) {
        if (!confirm("Excluir este documento?")) return;
        setDocumentos(getDocumentos().filter(d => d.id !== id));
        renderDocsAnexados();
    };
    const buscaDocEl = document.getElementById("buscaDocumento");
    if (buscaDocEl) buscaDocEl.addEventListener("input", renderDocsAnexados);

    // ==================== LIDERANÇA ====================
    function getLideranca() { return getDB("lideranca"); }
    function setLideranca(lista) { setDB("lideranca", lista); }
    function renderLideranca() {
        const tbody = document.getElementById("tabelaLideranca");
        if (!tbody) return;
        const buscaEl = document.getElementById("buscaLideranca");
        const filtroEl = document.getElementById("filtroCargo");
        const busca = (buscaEl?.value || "").toLowerCase();
        const filtroCargo = filtroEl?.value || "";
        const lista = getLideranca().filter(l =>
            (l.nome || "").toLowerCase().includes(busca) &&
            (!filtroCargo || l.cargo === filtroCargo)
        );
        tbody.innerHTML = lista.length
            ? lista.map(l => `<tr>
                <td><strong>${l.nome}</strong></td>
                <td><span class="badge badge-presente">${l.cargo}</span></td>
                <td>${l.unidade || "-"}</td>
                <td>${l.telefone || "-"}</td>
                <td>${l.email || "-"}</td>
                <td><span class="badge ${l.status === "Ativo" ? "badge-presente" : "badge-ausente"}">${l.status || "Ativo"}</span></td>
                <td class="action-icons">
                    <button onclick="editarLideranca(${l.id})" title="Editar">✏️</button>
                    <button class="delete" onclick="excluirLideranca(${l.id})" title="Excluir">🗑️</button>
                </td></tr>`).join("")
            : '<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:20px;">Nenhuma liderança cadastrada.</td></tr>';
    }
    window.abrirFormLideranca = function() {
        const card = document.getElementById("formLiderancaCard");
        if (card) card.style.display = "block";
        const tit = document.getElementById("formLiderancaTitulo");
        if (tit) tit.textContent = "Cadastrar Liderança";
        const form = document.getElementById("formLideranca");
        if (form) form.reset();
        const idEl = document.getElementById("liderancaId");
        if (idEl) idEl.value = "";
    };
    window.fecharFormLideranca = function() {
        const card = document.getElementById("formLiderancaCard");
        if (card) card.style.display = "none";
    };
    const formLiderancaEl = document.getElementById("formLideranca");
    if (formLiderancaEl) {
        formLiderancaEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const lista = getLideranca();
            const id = document.getElementById("liderancaId").value;
            const dados = {
                nome: document.getElementById("liderNome").value.trim(),
                cargo: document.getElementById("liderCargo").value,
                unidade: document.getElementById("liderUnidade").value.trim(),
                telefone: document.getElementById("liderTelefone").value.trim(),
                email: document.getElementById("liderEmail").value.trim(),
                dataPosse: document.getElementById("liderDataPosse").value,
                status: document.getElementById("liderStatus").value,
                obs: document.getElementById("liderObs").value.trim()
            };
            if (id) {
                const idx = lista.findIndex(l => l.id === Number(id));
                if (idx !== -1) lista[idx] = { ...lista[idx], ...dados };
            } else {
                const novoId = lista.length ? Math.max(...lista.map(l => l.id)) + 1 : 1;
                lista.push({ id: novoId, ...dados });
            }
            setLideranca(lista);
            alert("✅ Liderança salva!");
            fecharFormLideranca();
            renderLideranca();
            renderGeralLideranca();
        });
    }
    window.editarLideranca = function(id) {
        const l = getLideranca().find(x => x.id === id);
        if (!l) return;
        const card = document.getElementById("formLiderancaCard");
        if (card) card.style.display = "block";
        const tit = document.getElementById("formLiderancaTitulo");
        if (tit) tit.textContent = "Editar Liderança";
        document.getElementById("liderancaId").value = l.id;
        document.getElementById("liderNome").value = l.nome || "";
        document.getElementById("liderCargo").value = l.cargo || "";
        document.getElementById("liderUnidade").value = l.unidade || "";
        document.getElementById("liderTelefone").value = l.telefone || "";
        document.getElementById("liderEmail").value = l.email || "";
        document.getElementById("liderDataPosse").value = l.dataPosse || "";
        document.getElementById("liderStatus").value = l.status || "Ativo";
        document.getElementById("liderObs").value = l.obs || "";
    };
    window.excluirLideranca = function(id) {
        if (!confirm("Excluir esta liderança?")) return;
        setLideranca(getLideranca().filter(l => l.id !== id));
        renderLideranca();
        renderGeralLideranca();
    };
    const buscaLiderEl = document.getElementById("buscaLideranca");
    if (buscaLiderEl) buscaLiderEl.addEventListener("input", renderLideranca);
    const filtroCargoEl = document.getElementById("filtroCargo");
    if (filtroCargoEl) filtroCargoEl.addEventListener("change", renderLideranca);

    function renderGeralLideranca() {
        const lista = getLideranca();
        const ativos = lista.filter(l => (l.status || "Ativo") === "Ativo");
        const unidades = [...new Set(lista.map(l => l.unidade).filter(Boolean))];
        const cargos = [...new Set(lista.map(l => l.cargo).filter(Boolean))];
        const el1 = document.getElementById("totalLideranca");
        const el2 = document.getElementById("totalLiderancaAtivos");
        const el3 = document.getElementById("totalUnidadesLider");
        const el4 = document.getElementById("totalCargosLider");
        if (el1) el1.textContent = lista.length;
        if (el2) el2.textContent = ativos.length;
        if (el3) el3.textContent = unidades.length;
        if (el4) el4.textContent = cargos.length;

        const porCargo = {};
        lista.forEach(l => { if (!l.cargo) return; porCargo[l.cargo] = (porCargo[l.cargo] || 0) + 1; });
        const totalCargos = Object.values(porCargo).reduce((a,b) => a+b, 0) || 1;
        const ordenadoCargos = Object.entries(porCargo).sort((a,b) => b[1] - a[1]);
        const divCargos = document.getElementById("distribuicaoCargos");
        if (divCargos) {
            divCargos.innerHTML = ordenadoCargos.length
                ? ordenadoCargos.map(([cargo, qtd]) => {
                    const perc = Math.round((qtd / totalCargos) * 100);
                    return `<div class="distribuicao-item"><strong style="width:180px;">${cargo}</strong><div class="barra"><div class="barra-fill" style="width:${perc}%;"></div></div><span>${qtd} (${perc}%)</span></div>`;
                }).join("")
                : '<p class="muted">Nenhuma liderança cadastrada.</p>';
        }

        const porUnidade = {};
        lista.forEach(l => { if (!l.unidade) return; porUnidade[l.unidade] = (porUnidade[l.unidade] || 0) + 1; });
        const ordenadoUnidades = Object.entries(porUnidade).sort((a,b) => b[1] - a[1]);
        const divUnidades = document.getElementById("liderancaPorUnidade");
        if (divUnidades) {
            divUnidades.innerHTML = ordenadoUnidades.length
                ? ordenadoUnidades.map(([unidade, qtd]) => `<div class="card-lideranca"><div class="avatar">👥</div><div class="info"><h4>${unidade}</h4><p>${qtd} líder${qtd > 1 ? "es" : ""} nesta unidade</p></div><span class="cargo-badge">${qtd}</span></div>`).join("")
                : '<p class="muted">Nenhuma unidade com liderança cadastrada.</p>';
        }

        const divLista = document.getElementById("listaGeralLideranca");
        if (divLista) {
            divLista.innerHTML = lista.length
                ? lista.map(l => `<div class="card-lideranca"><div class="avatar">${(l.nome || "?").charAt(0).toUpperCase()}</div><div class="info"><h4>${l.nome}</h4><p>${l.cargo}${l.unidade ? ' • ' + l.unidade : ''}${l.telefone ? ' • ' + l.telefone : ''}</p></div><span class="cargo-badge ${l.status === "Ativo" ? "" : "inativo"}">${l.status || "Ativo"}</span></div>`).join("")
                : '<p class="muted">Nenhuma liderança cadastrada.</p>';
        }
    }

    // ==================== CONSELHEIROS ====================
    function renderConselheiros() {
        const tbody = document.getElementById("tabelaConselheiros");
        if (!tbody) return;
        const buscaEl = document.getElementById("buscaConselheiro");
        const filtroEl = document.getElementById("filtroUnidadeConselheiro");
        const busca = (buscaEl?.value || "").toLowerCase();
        const unidade = filtroEl?.value || "";
        const usuarios = getDB("usuarios").filter(u => u.tipo === "conselheiro");
        const unidades = [...new Set(usuarios.map(u => u.unidade).filter(Boolean))];
        if (filtroEl) filtroEl.innerHTML = '<option value="">Todas as unidades</option>' + unidades.map(u => `<option value="${u}">${u}</option>`).join("");
        const lista = usuarios.filter(u =>
            (u.nome || "").toLowerCase().includes(busca) &&
            (!unidade || u.unidade === unidade)
        );
        tbody.innerHTML = lista.length
            ? lista.map(u => `<tr>
                <td><strong>${u.nome || "-"}</strong></td>
                <td>${u.email}</td>
                <td>${u.unidade || "-"}</td>
                <td class="action-icons">
                    <button onclick="editarConselheiro('${u.email}')" title="Editar">✏️</button>
                    <button class="delete" onclick="excluirConselheiro('${u.email}')" title="Excluir">🗑️</button>
                </td></tr>`).join("")
            : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:20px;">Nenhum conselheiro cadastrado.</td></tr>';
    }
    window.abrirFormConselheiro = function() {
        const card = document.getElementById("formConselheiroCard");
        if (card) card.style.display = "block";
        const tit = document.getElementById("formConselheiroTitulo");
        if (tit) tit.textContent = "Cadastrar Conselheiro";
        const form = document.getElementById("formConselheiro");
        if (form) form.reset();
        const idEl = document.getElementById("conselheiroEmailOriginal");
        if (idEl) idEl.value = "";
    };
    window.fecharFormConselheiro = function() {
        const card = document.getElementById("formConselheiroCard");
        if (card) card.style.display = "none";
    };
    const formConselheiroEl = document.getElementById("formConselheiro");
    if (formConselheiroEl) {
        formConselheiroEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const usuarios = getDB("usuarios");
            const email = document.getElementById("consEmail").value.trim().toLowerCase();
            const original = document.getElementById("conselheiroEmailOriginal").value;
            const nome = document.getElementById("consNome").value.trim();
            const senha = document.getElementById("consSenha").value;
            const unidade = document.getElementById("consUnidade").value.trim();
            if (original) {
                const idx = usuarios.findIndex(u => u.email.toLowerCase() === original.toLowerCase());
                if (idx !== -1) {
                    if (email !== original.toLowerCase() && usuarios.find(u => u.email.toLowerCase() === email)) {
                        alert("❌ Já existe outro usuário com este e-mail!"); return;
                    }
                    usuarios[idx] = { ...usuarios[idx], nome, email, senha, unidade };
                }
            } else {
                if (usuarios.find(u => u.email.toLowerCase() === email)) {
                    alert("❌ Já existe um usuário com este e-mail!"); return;
                }
                usuarios.push({ email, senha, tipo: "conselheiro", nome, unidade });
            }
            setDB("usuarios", usuarios);
            alert("✅ Conselheiro salvo!");
            fecharFormConselheiro();
            renderConselheiros();
        });
    }
    window.editarConselheiro = function(email) {
        const u = getDB("usuarios").find(x => x.email === email);
        if (!u) return;
        const card = document.getElementById("formConselheiroCard");
        if (card) card.style.display = "block";
        const tit = document.getElementById("formConselheiroTitulo");
        if (tit) tit.textContent = "Editar Conselheiro";
        document.getElementById("conselheiroEmailOriginal").value = u.email;
        document.getElementById("consNome").value = u.nome || "";
        document.getElementById("consEmail").value = u.email || "";
        document.getElementById("consSenha").value = u.senha || "";
        document.getElementById("consUnidade").value = u.unidade || "";
    };
    window.excluirConselheiro = function(email) {
        if (!confirm("Excluir este conselheiro?")) return;
        setDB("usuarios", getDB("usuarios").filter(u => !(u.email === email && u.tipo === "conselheiro")));
        renderConselheiros();
    };
    const buscaConsEl = document.getElementById("buscaConselheiro");
    if (buscaConsEl) buscaConsEl.addEventListener("input", renderConselheiros);
    const filtroConsEl = document.getElementById("filtroUnidadeConselheiro");
    if (filtroConsEl) filtroConsEl.addEventListener("change", renderConselheiros);

    // ==================== CLUBE ====================
    function getConfigClube() {
        try { return JSON.parse(localStorage.getItem("configClube") || "{}"); }
        catch (e) { return {}; }
    }
    function preencherFormularioClube() {
        const c = getConfigClube();
        const campos = {
            clubeNome: c.nome || "", clubeRegiao: c.regiao || "",
            clubeEndereco: c.endereco || "", clubeTelefone: c.telefone || "",
            clubeEmail: c.email || "", clubeSite: c.site || "",
            clubeLogo: c.logo || "", clubeCor: c.cor || "#1b4332",
            clubeHistoria: c.historia || "", clubeDiaReuniao: c.diaReuniao || "",
            clubeHoraReuniao: c.horaReuniao || "", clubeMensalidade: c.mensalidade || "",
            clubePix: c.pix || "", clubeSeguradora: c.seguradora || "",
            clubeValidadeSeguro: c.validadeSeguro || ""
        };
        Object.entries(campos).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        });
        ["docFichaCadastro","docFichaMedica","docTermoImagem","docTermoLgpd"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = c[id] !== false;
        });
        ["docRG","docFoto"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = c[id] === true;
        });
        renderPreviewClube(c);
    }
    function renderPreviewClube(c) {
        const container = document.getElementById("previewClube");
        if (!container) return;
        const logoHtml = c.logo ? `<img src="${c.logo}" alt="Logo" onerror="this.parentElement.innerHTML='🏕️'">` : "🏕️";
        container.innerHTML = `<div class="preview-clube">
            <div class="preview-clube-header">
                <div class="preview-clube-logo">${logoHtml}</div>
                <div><div class="preview-clube-nome">${c.nome || "Nome do Clube"}</div><div class="preview-clube-regiao">${c.regiao || "Região / Associação"}</div></div>
            </div>
            <div class="preview-clube-info">
                <div><strong>Endereço</strong>${c.endereco || "-"}</div>
                <div><strong>Telefone</strong>${c.telefone || "-"}</div>
                <div><strong>E-mail</strong>${c.email || "-"}</div>
                <div><strong>Reuniões</strong>${c.diaReuniao || "-"}${c.horaReuniao ? ' às ' + c.horaReuniao : ''}</div>
                <div><strong>Mensalidade</strong>${c.mensalidade ? 'R$ ' + Number(c.mensalidade).toFixed(2).replace('.', ',') : "-"}</div>
                <div><strong>Pix</strong>${c.pix || "-"}</div>
            </div>
        </div>`;
    }
    const formClubeEl = document.getElementById("formClube");
    if (formClubeEl) {
        formClubeEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const config = {
                nome: document.getElementById("clubeNome").value.trim(),
                regiao: document.getElementById("clubeRegiao").value.trim(),
                endereco: document.getElementById("clubeEndereco").value.trim(),
                telefone: document.getElementById("clubeTelefone").value.trim(),
                email: document.getElementById("clubeEmail").value.trim(),
                site: document.getElementById("clubeSite").value.trim(),
                logo: document.getElementById("clubeLogo").value.trim(),
                cor: document.getElementById("clubeCor").value,
                historia: document.getElementById("clubeHistoria").value.trim(),
                docFichaCadastro: document.getElementById("docFichaCadastro").checked,
                docFichaMedica: document.getElementById("docFichaMedica").checked,
                docRG: document.getElementById("docRG").checked,
                docFoto: document.getElementById("docFoto").checked,
                docTermoImagem: document.getElementById("docTermoImagem").checked,
                docTermoLgpd: document.getElementById("docTermoLgpd").checked,
                diaReuniao: document.getElementById("clubeDiaReuniao").value,
                horaReuniao: document.getElementById("clubeHoraReuniao").value,
                mensalidade: document.getElementById("clubeMensalidade").value,
                pix: document.getElementById("clubePix").value.trim(),
                seguradora: document.getElementById("clubeSeguradora").value.trim(),
                validadeSeguro: document.getElementById("clubeValidadeSeguro").value
            };
            localStorage.setItem("configClube", JSON.stringify(config));
            alert("✅ Configurações do clube salvas!");
            renderPreviewClube(config);
        });
    }
    const btnRestaurarEl = document.getElementById("btnRestaurarClube");
    if (btnRestaurarEl) {
        btnRestaurarEl.addEventListener("click", function() {
            if (!confirm("Restaurar as configurações padrão do clube?")) return;
            localStorage.removeItem("configClube");
            formClubeEl.reset();
            preencherFormularioClube();
            alert("🔄 Configurações restauradas.");
        });
    }

    renderDashboard();
}

// ======================================================
// PAINEL DA LIDERANÇA
// ======================================================
if (document.body.dataset.page === "lideranca") {
    const sessao = protegerPagina("lideranca");
    const userNameEl = document.getElementById("userName");
    if (userNameEl) userNameEl.textContent = (sessao && sessao.nome) ? sessao.nome : "Liderança";
    const avatarLider = document.querySelector(".user-avatar");
    if (avatarLider) avatarLider.textContent = (sessao && sessao.nome) ? sessao.nome.charAt(0).toUpperCase() : "L";

    const navItems = document.querySelectorAll(".sidebar .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", function() {
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
            const tab = item.dataset.tab;
            const sec = document.getElementById("tab-" + tab);
            if (sec) sec.classList.add("active");
            const pt = document.getElementById("pageTitle");
            if (pt) pt.textContent = item.dataset.title || "Painel da Liderança";
            const sb = document.getElementById("sidebar");
            if (sb) sb.classList.remove("open");

            if (tab === "inicio") renderInicioLider();
            if (tab === "progresso") renderProgressoLider();
            if (tab === "calendario") renderCalendarioLider();
            if (tab === "avisos") renderAvisosLider();
            if (tab === "relatorios") renderRelatoriosLider();
            if (tab === "ranking") renderRankingLider();
            if (tab === "avisos-clube") renderAvisosClubeLider();
        });
    });

    function calcularRankingUnidades() {
        const desbravadores = getDB("desbravadores");
        const presencas = getDB("presencas");
        const progressos = getDB("progressos");
        const unidades = {};
        desbravadores.forEach(d => {
            if (!unidades[d.unidade]) unidades[d.unidade] = { membros: 0, presencas: 0, requisitos: 0, totalReq: 0 };
            unidades[d.unidade].membros++;
            unidades[d.unidade].presencas += presencas.filter(p => p.presentes.includes(d.id)).length;
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            unidades[d.unidade].requisitos += (progressos[String(d.id)] || []).length;
            unidades[d.unidade].totalReq += req.length;
        });
        return Object.entries(unidades).map(([nome, dados]) => {
            const percPresenca = dados.membros > 0 && presencas.length > 0 ? (dados.presencas / (dados.membros * presencas.length)) * 100 : 0;
            const percProgresso = dados.totalReq > 0 ? (dados.requisitos / dados.totalReq) * 100 : 0;
            const pontuacao = (percPresenca + percProgresso) / 2;
            return { nome, ...dados, pontuacao, percPresenca, percProgresso };
        }).sort((a,b) => b.pontuacao - a.pontuacao);
    }
    function renderInicioLider() {
        const desbravadores = getDB("desbravadores");
        const eventos = getDB("eventos");
        const avisos = getDB("avisos");
        const progressos = getDB("progressos");
        const hojeStr = new Date().toISOString().split("T")[0];
        const itd = document.getElementById("inicioTotalDesb");
        if (itd) itd.textContent = desbravadores.length;
        let somaProgresso = 0;
        desbravadores.forEach(d => {
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            if (req.length) somaProgresso += (conc / req.length) * 100;
        });
        const media = desbravadores.length ? Math.round(somaProgresso / desbravadores.length) : 0;
        const imp = document.getElementById("inicioMediaProgresso");
        if (imp) imp.textContent = media + "%";
        const futuros = eventos.filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        const ie = document.getElementById("inicioEventos");
        const ia = document.getElementById("inicioAvisos");
        if (ie) ie.textContent = futuros.length;
        if (ia) ia.textContent = avisos.length;
        const ipe = document.getElementById("inicioProximoEvento");
        if (ipe) ipe.innerHTML = futuros.length
            ? `<div class="historico-item"><strong>${formatarData(futuros[0].data)}</strong> — ${futuros[0].titulo}${futuros[0].local ? ' ('+futuros[0].local+')' : ''}</div>`
            : '<p class="muted">Nenhum evento agendado.</p>';
        const ranking = calcularRankingUnidades();
        const idest = document.getElementById("inicioDestaque");
        if (idest) {
            idest.innerHTML = ranking.length
                ? `<div class="ranking-item"><div class="ranking-posicao">🥇</div><div class="ranking-info"><h4>${ranking[0].nome}</h4><p>${ranking[0].membros} membros • ${Math.round(ranking[0].percPresenca)}% presença • ${Math.round(ranking[0].percProgresso)}% progresso</p></div><div style="margin-left:12px;font-weight:800;color:#0b1120;">${Math.round(ranking[0].pontuacao)}</div></div>`
                : '<p class="muted">Sem dados para o ranking.</p>';
        }
    }
    function renderProgressoLider() {
        const select = document.getElementById("selectDesbravadorProgresso");
        if (!select) return;
        const desbravadores = getDB("desbravadores");
        select.innerHTML = desbravadores.map(d => `<option value="${d.id}">${d.nome} — ${d.classe}</option>`).join("") || '<option>Nenhum desbravador cadastrado</option>';
        select.onchange = () => renderListaProgressoLider(Number(select.value));
        if (desbravadores.length) renderListaProgressoLider(desbravadores[0].id);
        const porClasse = {};
        desbravadores.forEach(d => {
            if (!porClasse[d.classe]) porClasse[d.classe] = { total: 0, feito: 0, soma: 0 };
            porClasse[d.classe].total++;
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (getDB("progressos")[String(d.id)] || []).length;
            porClasse[d.classe].feito += conc;
            if (req.length) porClasse[d.classe].soma += (conc / req.length) * 100;
        });
        const rpc = document.getElementById("resumoProgressoClasse");
        if (rpc) {
            rpc.innerHTML = Object.entries(porClasse).length
                ? Object.entries(porClasse).map(([classe, dados]) => {
                    const media = dados.total ? Math.round(dados.soma / dados.total) : 0;
                    return `<div class="distribuicao-item"><strong style="width:140px;">${classe}</strong><div class="barra"><div class="barra-fill" style="width:${media}%;"></div></div><span>${dados.total} membro${dados.total > 1 ? 's' : ''} • ${media}%</span></div>`;
                }).join("")
                : '<p class="muted">Nenhum desbravador cadastrado.</p>';
        }
    }
    function renderListaProgressoLider(id) {
        const container = document.getElementById("listaProgressoAdmin");
        if (!container) return;
        const desbravador = getDB("desbravadores").find(d => d.id === id);
        if (!desbravador) { container.innerHTML = ""; return; }
        const requisitos = REQUISITOS_POR_CLASSE[desbravador.classe] || [];
        const concluidos = (getDB("progressos")[String(id)] || []);
        const total = requisitos.length;
        const feitos = concluidos.length;
        const percentual = total > 0 ? Math.round((feitos / total) * 100) : 0;
        let html = `<div style="margin-bottom:15px;"><div style="display:flex;justify-content:space-between;margin-bottom:6px;font-weight:700;"><span>${desbravador.nome} — ${desbravador.classe}</span><span>${feitos}/${total} (${percentual}%)</span></div><div style="background:#e2e8f0;border-radius:20px;height:14px;overflow:hidden;"><div style="background:var(--yellow);height:100%;width:${percentual}%;transition:width .4s;"></div></div></div><ul style="list-style:none;">`;
        requisitos.forEach((req, i) => {
            const feito = concluidos.includes(i);
            html += `<li style="padding:8px 0;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;"><span style="font-size:16px;">${feito ? "✅" : "⬜"}</span><span style="${feito ? "text-decoration:line-through;color:#94a3b8;" : ""}">${req}</span></li>`;
        });
        html += "</ul>";
        container.innerHTML = html;
    }

    let anoLider = new Date().getFullYear();
    let mesLider = new Date().getMonth();
    function renderCalendarioLider() {
        const container = document.getElementById("calendario");
        if (!container) return;
        const titulo = document.getElementById("mesAtual");
        if (!titulo) return;
        const nomesMeses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
        titulo.textContent = `${nomesMeses[mesLider]} ${anoLider}`;
        const primeiroDia = new Date(anoLider, mesLider, 1).getDay();
        const diasNoMes = new Date(anoLider, mesLider + 1, 0).getDate();
        const eventos = getDB("eventos");
        let html = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d => `<div class="dia-semana">${d}</div>`).join("");
        for (let i = 0; i < primeiroDia; i++) html += '<div class="dia vazio"></div>';
        const agora = new Date();
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const dataStr = `${anoLider}-${String(mesLider+1).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
            const evsDia = eventos.filter(e => e.data === dataStr);
            const isHoje = agora.getFullYear() === anoLider && agora.getMonth() === mesLider && agora.getDate() === dia;
            html += `<div class="dia ${isHoje ? 'hoje' : ''}"><div class="numero">${dia}</div>${evsDia.map(e => `<div class="evento" title="${e.titulo}">${e.titulo}</div>`).join("")}</div>`;
        }
        container.innerHTML = html;
        const hojeStr = new Date().toISOString().split("T")[0];
        const futuros = eventos.filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        const le = document.getElementById("listaEventos");
        if (le) le.innerHTML = futuros.length
            ? futuros.map(e => `<div class="evento-item"><div><strong>${formatarData(e.data)}</strong> — ${e.titulo}${e.local ? ' ('+e.local+')' : ''}</div></div>`).join("")
            : '<p class="muted">Nenhum evento futuro.</p>';
    }
    const maEl = document.getElementById("mesAnterior");
    if (maEl) maEl.addEventListener("click", () => { mesLider--; if (mesLider < 0) { mesLider = 11; anoLider--; } renderCalendarioLider(); });
    const pmEl = document.getElementById("proximoMes");
    if (pmEl) pmEl.addEventListener("click", () => { mesLider++; if (mesLider > 11) { mesLider = 0; anoLider++; } renderCalendarioLider(); });

    const formAvisoEl = document.getElementById("formAviso");
    if (formAvisoEl) {
        formAvisoEl.addEventListener("submit", function(e) {
            e.preventDefault();
            const avisos = getDB("avisos");
            const novoId = avisos.length ? Math.max(...avisos.map(a => a.id)) + 1 : 1;
            avisos.push({ id: novoId, titulo: document.getElementById("tituloAviso").value.trim(), data: document.getElementById("dataAviso").value, texto: document.getElementById("textoAviso").value.trim(), autor: (sessao && sessao.nome) ? sessao.nome : "Liderança" });
            setDB("avisos", avisos); this.reset(); alert("✅ Aviso publicado!"); renderAvisosLider();
        });
    }
    function renderAvisosLider() {
        const container = document.getElementById("listaAvisos");
        if (!container) return;
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = avisos.length
            ? avisos.map(a => `<div class="aviso-item"><h4>${a.titulo}</h4><div class="aviso-data">📅 ${formatarData(a.data)}${a.autor ? ' • por ' + a.autor : ''}</div><p>${a.texto}</p><button class="btn-delete" onclick="excluirAvisoLider(${a.id})">Excluir</button></div>`).join("")
            : '<p class="muted">Nenhum aviso publicado.</p>';
    }
    window.excluirAvisoLider = function(id) {
        if (!confirm("Excluir este aviso?")) return;
        setDB("avisos", getDB("avisos").filter(a => a.id !== id));
        renderAvisosLider();
    };

    function renderRelatoriosLider() {
        const desbravadores = getDB("desbravadores");
        const presencas = getDB("presencas");
        const progressos = getDB("progressos");
        const totalReunioes = presencas.length;
        const rtr = document.getElementById("relTotalReunioes");
        if (rtr) rtr.textContent = totalReunioes;
        let somaPres = 0;
        desbravadores.forEach(d => { somaPres += presencas.filter(p => p.presentes.includes(d.id)).length; });
        const percPresencaGeral = (desbravadores.length && totalReunioes) ? Math.round((somaPres / (desbravadores.length * totalReunioes)) * 100) : 0;
        const rpg = document.getElementById("relPresencaGeral");
        if (rpg) rpg.textContent = percPresencaGeral + "%";
        let somaProg = 0;
        desbravadores.forEach(d => {
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            if (req.length) somaProg += (conc / req.length) * 100;
        });
        const percProgressoGeral = desbravadores.length ? Math.round(somaProg / desbravadores.length) : 0;
        const rprg = document.getElementById("relProgressoGeral");
        if (rprg) rprg.textContent = percProgressoGeral + "%";
        const porClasse = {};
        desbravadores.forEach(d => {
            if (!porClasse[d.classe]) porClasse[d.classe] = { soma: 0, total: 0 };
            porClasse[d.classe].total++;
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            if (req.length) porClasse[d.classe].soma += (conc / req.length) * 100;
        });
        const classesOrdenadas = Object.entries(porClasse).map(([classe, dados]) => ({ classe, media: dados.total ? dados.soma / dados.total : 0 })).sort((a,b) => b.media - a.media);
        const rmc = document.getElementById("relMelhorClasse");
        if (rmc) rmc.textContent = classesOrdenadas.length ? classesOrdenadas[0].classe : "-";
        const rp = document.getElementById("relatorioPresencas");
        if (rp) rp.innerHTML = desbravadores.length
            ? desbravadores.map(d => {
                const pres = presencas.filter(p => p.presentes.includes(d.id)).length;
                const perc = totalReunioes ? Math.round((pres / totalReunioes) * 100) : 0;
                return `<div class="distribuicao-item"><strong style="width:180px;">${d.nome}</strong><div class="barra"><div class="barra-fill" style="width:${perc}%;"></div></div><span>${pres}/${totalReunioes} (${perc}%)</span></div>`;
            }).join("")
            : '<p class="muted">Nenhum desbravador cadastrado.</p>';
        const rpr = document.getElementById("relatorioProgressos");
        if (rpr) rpr.innerHTML = desbravadores.length
            ? desbravadores.map(d => {
                const req = REQUISITOS_POR_CLASSE[d.classe] || [];
                const conc = (progressos[String(d.id)] || []).length;
                const perc = req.length ? Math.round((conc / req.length) * 100) : 0;
                return `<div class="distribuicao-item"><strong style="width:180px;">${d.nome}</strong><div class="barra"><div class="barra-fill" style="width:${perc}%;"></div></div><span>${conc}/${req.length} (${perc}%)</span></div>`;
            }).join("")
            : '<p class="muted">Nenhum desbravador cadastrado.</p>';
    }
    function renderRankingLider() {
        const container = document.getElementById("rankingUnidades");
        if (!container) return;
        const ranking = calcularRankingUnidades();
        container.innerHTML = ranking.length
            ? ranking.map((u, i) => `<div class="ranking-item"><div class="ranking-posicao">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i+1)+"º"}</div><div class="ranking-info"><h4>${u.nome}</h4><p>${u.membros} membros • ${Math.round(u.percPresenca)}% presença • ${Math.round(u.percProgresso)}% progresso</p></div><div class="ranking-barra"><div class="ranking-barra-fill" style="width:${u.pontuacao}%;"></div></div><div style="margin-left:12px;font-weight:800;color:#0b1120;">${Math.round(u.pontuacao)}</div></div>`).join("")
            : '<p class="muted">Cadastre desbravadores para ver o ranking.</p>';
    }
    function renderAvisosClubeLider() {
        const container = document.getElementById("avisosClube");
        if (!container) return;
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = avisos.length
            ? avisos.map(a => `<div class="aviso-item"><h4>${a.titulo}</h4><div class="aviso-data">📅 ${formatarData(a.data)}${a.autor ? ' • por ' + a.autor : ''}</div><p>${a.texto}</p></div>`).join("")
            : '<p class="muted">Nenhum aviso no momento.</p>';
    }

    renderInicioLider();
}

// ======================================================
// PAINEL DO CONSELHEIRO
// ======================================================
if (document.body.dataset.page === "conselheiro") {
    const sessao = protegerPagina("conselheiro");
    const unidadeConselheiro = sessao && sessao.unidade ? sessao.unidade : null;
    const userNameEl = document.getElementById("userName");
    if (userNameEl) userNameEl.textContent = (sessao && sessao.nome) ? sessao.nome : "Conselheiro";
    const avatarEl = document.querySelector(".user-avatar");
    if (avatarEl) avatarEl.textContent = (sessao && sessao.nome) ? sessao.nome.charAt(0).toUpperCase() : "C";

    const navItems = document.querySelectorAll(".sidebar .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", function() {
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
            const tab = item.dataset.tab;
            const sec = document.getElementById("tab-" + tab);
            if (sec) sec.classList.add("active");
            const pt = document.getElementById("pageTitle");
            if (pt) pt.textContent = item.dataset.title || "Painel do Conselheiro";
            const sb = document.getElementById("sidebar");
            if (sb) sb.classList.remove("open");

            if (tab === "inicio") renderInicioConselheiro();
            if (tab === "unidade") renderUnidade();
            if (tab === "presenca") renderHistoricoPresencasConselheiro();
            if (tab === "progresso") renderProgressoConselheiro();
            if (tab === "calendario") renderCalendarioConselheiro();
            if (tab === "avisos") renderAvisosConselheiro();
            if (tab === "relatorios") renderRelatoriosConselheiro();
        });
    });

    function membrosDaUnidade() {
        const todos = getDB("desbravadores");
        if (!unidadeConselheiro) return todos;
        return todos.filter(d => d.unidade === unidadeConselheiro);
    }
    function renderInicioConselheiro() {
        const membros = membrosDaUnidade();
        const presencas = getDB("presencas");
        const eventos = getDB("eventos");
        const progressos = getDB("progressos");
        const hojeStr = new Date().toISOString().split("T")[0];
        const itm = document.getElementById("inicioTotalMembros");
        if (itm) itm.textContent = membros.length;
        let somaProgresso = 0;
        membros.forEach(d => {
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            if (req.length) somaProgresso += (conc / req.length) * 100;
        });
        const media = membros.length ? Math.round(somaProgresso / membros.length) : 0;
        const imp = document.getElementById("inicioMediaProgresso");
        if (imp) imp.textContent = media + "%";
        const totalReunioes = presencas.length;
        let somaPres = 0;
        membros.forEach(d => { somaPres += presencas.filter(p => p.presentes.includes(d.id)).length; });
        const presencaMedia = (membros.length && totalReunioes) ? Math.round((somaPres / (membros.length * totalReunioes)) * 100) : 0;
        const ipm = document.getElementById("inicioPresencaMedia");
        if (ipm) ipm.textContent = presencaMedia + "%";
        const futuros = eventos.filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        const ie = document.getElementById("inicioEventos");
        if (ie) ie.textContent = futuros.length;
        const ipe = document.getElementById("inicioProximoEvento");
        if (ipe) ipe.innerHTML = futuros.length
            ? `<div class="historico-item"><strong>${formatarData(futuros[0].data)}</strong> — ${futuros[0].titulo}${futuros[0].local ? ' ('+futuros[0].local+')' : ''}</div>`
            : '<p class="muted">Nenhum evento agendado.</p>';
        let destaque = null;
        membros.forEach(d => {
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            const perc = req.length ? (conc / req.length) * 100 : 0;
            if (!destaque || perc > destaque.perc) destaque = { d, perc };
        });
        const idu = document.getElementById("inicioDestaqueUnidade");
        if (idu) {
            idu.innerHTML = destaque
                ? `<div class="card-lideranca"><div class="avatar">${destaque.d.nome.charAt(0).toUpperCase()}</div><div class="info"><h4>${destaque.d.nome}</h4><p>${destaque.d.classe} • ${Math.round(destaque.perc)}% do caderno</p></div><span class="cargo-badge">⭐ Destaque</span></div>`
                : '<p class="muted">Nenhum membro na unidade.</p>';
        }
    }
    function renderUnidade() {
        const membros = membrosDaUnidade();
        const presencas = getDB("presencas");
        const progressos = getDB("progressos");
        const totalReunioes = presencas.length;
        const info = document.getElementById("infoUnidade");
        if (info) info.innerHTML = `Unidade: <strong>${unidadeConselheiro || "Todas"}</strong> • ${membros.length} membro(s)`;
        const tbody = document.getElementById("tabelaUnidade");
        if (!tbody) return;
        tbody.innerHTML = membros.length
            ? membros.map(d => {
                const req = REQUISITOS_POR_CLASSE[d.classe] || [];
                const conc = (progressos[String(d.id)] || []).length;
                const percProg = req.length ? Math.round((conc / req.length) * 100) : 0;
                const pres = presencas.filter(p => p.presentes.includes(d.id)).length;
                const percPres = totalReunioes ? Math.round((pres / totalReunioes) * 100) : 0;
                return `<tr><td><strong>${d.nome}</strong></td><td>${d.classe}</td><td>${formatarData(d.nascimento)}</td><td><span class="badge ${percProg >= 70 ? 'badge-presente' : 'badge-ausente'}">${percProg}%</span></td><td><span class="badge ${percPres >= 70 ? 'badge-presente' : 'badge-ausente'}">${percPres}%</span></td></tr>`;
            }).join("")
            : '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:20px;">Nenhum desbravador nesta unidade.</td></tr>';
    }
    let dataAtual = null;
    const carregarEl = document.getElementById("carregarPresenca");
    if (carregarEl) {
        carregarEl.addEventListener("click", function() {
            dataAtual = document.getElementById("dataPresenca").value;
            if (!dataAtual) { alert("Escolha uma data!"); return; }
            renderListaPresencaConselheiro();
        });
    }
    function renderListaPresencaConselheiro() {
        const container = document.getElementById("listaPresenca");
        const btnSalvar = document.getElementById("salvarPresenca");
        if (!container || !btnSalvar) return;
        const membros = membrosDaUnidade();
        const registro = getDB("presencas").find(p => p.data === dataAtual);
        const presentes = registro ? registro.presentes : [];
        if (!membros.length) { container.innerHTML = '<p class="muted">Nenhum desbravador nesta unidade.</p>'; btnSalvar.style.display = "none"; return; }
        container.innerHTML = membros.map(d =>
            `<label class="lista-presenca-item ${presentes.includes(d.id) ? 'presente' : ''}">
                <input type="checkbox" data-id="${d.id}" ${presentes.includes(d.id) ? 'checked' : ''}>
                <strong>${d.nome}</strong> — ${d.classe}
            </label>`).join("");
        btnSalvar.style.display = "inline-flex";
        container.querySelectorAll("input[type=checkbox]").forEach(cb => {
            cb.addEventListener("change", () => cb.parentElement.classList.toggle("presente", cb.checked));
        });
    }
    const salvarEl = document.getElementById("salvarPresenca");
    if (salvarEl) {
        salvarEl.addEventListener("click", function() {
            if (!dataAtual) return;
            const checks = document.querySelectorAll("#listaPresenca input[type=checkbox]");
            const presentes = [...checks].filter(c => c.checked).map(c => Number(c.dataset.id));
            const membros = membrosDaUnidade();
            const membrosIds = membros.map(m => m.id);
            let presencas = getDB("presencas").filter(p => p.data !== dataAtual);
            const registroAtual = getDB("presencas").find(p => p.data === dataAtual);
            if (registroAtual) {
                const outrosPresentes = registroAtual.presentes.filter(id => !membrosIds.includes(id));
                presencas.push({ data: dataAtual, presentes: [...outrosPresentes, ...presentes] });
            } else {
                presencas.push({ data: dataAtual, presentes });
            }
            setDB("presencas", presencas);
            alert(`✅ Presença de ${formatarData(dataAtual)} salva! (${presentes.length} membros da unidade)`);
            renderHistoricoPresencasConselheiro();
        });
    }
    function renderHistoricoPresencasConselheiro() {
        const container = document.getElementById("historicoPresencas");
        if (!container) return;
        const presencas = getDB("presencas").sort((a,b) => b.data.localeCompare(a.data));
        const membros = membrosDaUnidade();
        const membrosIds = membros.map(m => m.id);
        const totalReunioes = presencas.length;
        container.innerHTML = totalReunioes
            ? presencas.map(p => {
                const presentesDaUnidade = p.presentes.filter(id => membrosIds.includes(id)).length;
                return `<div class="historico-item"><span><strong>${formatarData(p.data)}</strong></span><span>${presentesDaUnidade} de ${membros.length} da unidade</span></div>`;
            }).join("")
            : '<p class="muted">Nenhuma presença registrada.</p>';
    }

    // ==================== PROGRESSO INTERATIVO (Conselheiro) ====================
    let progressoSelecionadoId = null;
    let progressoTempConcluidos = [];

    function renderProgressoConselheiro() {
        const select = document.getElementById("selectDesbravadorProgresso");
        if (!select) return;
        const membros = membrosDaUnidade();
        select.innerHTML = membros.map(d => `<option value="${d.id}">${d.nome} — ${d.classe}</option>`).join("")
            || '<option value="">Nenhum desbravador na unidade</option>';

        select.onchange = () => {
            progressoSelecionadoId = Number(select.value);
            carregarProgressoConselheiro();
        };

        if (membros.length) {
            progressoSelecionadoId = membros[0].id;
            select.value = membros[0].id;
            carregarProgressoConselheiro();
        }

        const porClasse = {};
        membros.forEach(d => {
            if (!porClasse[d.classe]) porClasse[d.classe] = { total: 0, soma: 0 };
            porClasse[d.classe].total++;
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (getDB("progressos")[String(d.id)] || []).length;
            if (req.length) porClasse[d.classe].soma += (conc / req.length) * 100;
        });
        const rpc = document.getElementById("resumoProgressoClasse");
        if (rpc) {
            rpc.innerHTML = Object.entries(porClasse).length
                ? Object.entries(porClasse).map(([classe, dados]) => {
                    const media = dados.total ? Math.round(dados.soma / dados.total) : 0;
                    return `<div class="distribuicao-item"><strong style="width:140px;">${classe}</strong><div class="barra"><div class="barra-fill" style="width:${media}%;"></div></div><span>${dados.total} membro${dados.total > 1 ? 's' : ''} • ${media}%</span></div>`;
                }).join("")
                : '<p class="muted">Nenhum desbravador na unidade.</p>';
        }
    }

    function carregarProgressoConselheiro() {
        const container = document.getElementById("listaProgressoAdmin");
        if (!container || !progressoSelecionadoId) return;

        const desbravador = getDB("desbravadores").find(d => d.id === progressoSelecionadoId);
        if (!desbravador) { container.innerHTML = ""; return; }

        const requisitos = REQUISITOS_POR_CLASSE[desbravador.classe] || [];
        progressoTempConcluidos = [...(getDB("progressos")[String(desbravador.id)] || [])];

        const total = requisitos.length;
        const feitos = progressoTempConcluidos.length;
        const percentual = total > 0 ? Math.round((feitos / total) * 100) : 0;
        const cor = percentual < 30 ? "#dc2626" : percentual < 70 ? "#ea580c" : "#16a34a";

        const nomeClasse = document.getElementById("progressoNomeClasse");
        const contagem = document.getElementById("progressoContagem");
        const fill = document.getElementById("progressoBarraFill");
        if (nomeClasse) nomeClasse.textContent = `${desbravador.nome} — ${desbravador.classe}`;
        if (contagem) contagem.textContent = `${feitos}/${total} (${percentual}%)`;
        if (fill) { fill.style.width = percentual + "%"; fill.style.background = cor; }

        container.innerHTML = requisitos.map((req, i) => {
            const feito = progressoTempConcluidos.includes(i);
            return `<label class="progresso-item ${feito ? 'feito' : ''}">
                <input type="checkbox" data-idx="${i}" ${feito ? 'checked' : ''}>
                <span class="check-icon">${feito ? "✅" : "⬜"}</span>
                <span class="texto">${req}</span>
            </label>`;
        }).join("") || '<p class="muted">Nenhum requisito para esta classe.</p>';

        container.querySelectorAll("input[type=checkbox]").forEach(cb => {
            cb.addEventListener("change", function() {
                const idx = Number(cb.dataset.idx);
                if (cb.checked) {
                    if (!progressoTempConcluidos.includes(idx)) progressoTempConcluidos.push(idx);
                } else {
                    progressoTempConcluidos = progressoTempConcluidos.filter(x => x !== idx);
                }
                const item = cb.closest(".progresso-item");
                item.classList.toggle("feito", cb.checked);
                item.querySelector(".check-icon").textContent = cb.checked ? "✅" : "⬜";

                const novosFeitos = progressoTempConcluidos.length;
                const novoPerc = total > 0 ? Math.round((novosFeitos / total) * 100) : 0;
                const novaCor = novoPerc < 30 ? "#dc2626" : novoPerc < 70 ? "#ea580c" : "#16a34a";
                if (contagem) contagem.textContent = `${novosFeitos}/${total} (${novoPerc}%)`;
                if (fill) { fill.style.width = novoPerc + "%"; fill.style.background = novaCor; }
            });
        });
    }

    const salvarProgressoConselheiroEl = document.getElementById("salvarProgressoConselheiro");
    if (salvarProgressoConselheiroEl) {
        salvarProgressoConselheiroEl.addEventListener("click", function() {
            if (!progressoSelecionadoId) { alert("Selecione um desbravador!"); return; }
            const progressos = getDB("progressos");
            progressos[String(progressoSelecionadoId)] = progressoTempConcluidos;
            setDB("progressos", progressos);
            alert("✅ Progresso salvo com sucesso!");
            renderProgressoConselheiro();
        });
    }

    let anoC = new Date().getFullYear();
    let mesC = new Date().getMonth();
    function renderCalendarioConselheiro() {
        const container = document.getElementById("calendario");
        if (!container) return;
        const titulo = document.getElementById("mesAtual");
        if (!titulo) return;
        const nomesMeses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
        titulo.textContent = `${nomesMeses[mesC]} ${anoC}`;
        const primeiroDia = new Date(anoC, mesC, 1).getDay();
        const diasNoMes = new Date(anoC, mesC + 1, 0).getDate();
        const eventos = getDB("eventos");
        let html = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d => `<div class="dia-semana">${d}</div>`).join("");
        for (let i = 0; i < primeiroDia; i++) html += '<div class="dia vazio"></div>';
        const agora = new Date();
        for (let dia = 1; dia <= diasNoMes; dia++) {
            const dataStr = `${anoC}-${String(mesC+1).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
            const evsDia = eventos.filter(e => e.data === dataStr);
            const isHoje = agora.getFullYear() === anoC && agora.getMonth() === mesC && agora.getDate() === dia;
            html += `<div class="dia ${isHoje ? 'hoje' : ''}"><div class="numero">${dia}</div>${evsDia.map(e => `<div class="evento" title="${e.titulo}">${e.titulo}</div>`).join("")}</div>`;
        }
        container.innerHTML = html;
        const hojeStr = new Date().toISOString().split("T")[0];
        const futuros = eventos.filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        const le = document.getElementById("listaEventos");
        if (le) le.innerHTML = futuros.length
            ? futuros.map(e => `<div class="evento-item"><div><strong>${formatarData(e.data)}</strong> — ${e.titulo}${e.local ? ' ('+e.local+')' : ''}</div></div>`).join("")
            : '<p class="muted">Nenhum evento futuro.</p>';
    }
    const maEl = document.getElementById("mesAnterior");
    if (maEl) maEl.addEventListener("click", () => { mesC--; if (mesC < 0) { mesC = 11; anoC--; } renderCalendarioConselheiro(); });
    const pmEl = document.getElementById("proximoMes");
    if (pmEl) pmEl.addEventListener("click", () => { mesC++; if (mesC > 11) { mesC = 0; anoC++; } renderCalendarioConselheiro(); });

    function renderAvisosConselheiro() {
        const container = document.getElementById("avisosClube");
        if (!container) return;
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = avisos.length
            ? avisos.map(a => `<div class="aviso-item"><h4>${a.titulo}</h4><div class="aviso-data">📅 ${formatarData(a.data)}${a.autor ? ' • por ' + a.autor : ''}</div><p>${a.texto}</p></div>`).join("")
            : '<p class="muted">Nenhum aviso no momento.</p>';
    }

    function renderRelatoriosConselheiro() {
        const membros = membrosDaUnidade();
        const presencas = getDB("presencas");
        const progressos = getDB("progressos");
        const totalReunioes = presencas.length;
        const rtm = document.getElementById("relTotalMembros");
        if (rtm) rtm.textContent = membros.length;
        const rtr = document.getElementById("relTotalReunioes");
        if (rtr) rtr.textContent = totalReunioes;
        let somaPres = 0;
        membros.forEach(d => { somaPres += presencas.filter(p => p.presentes.includes(d.id)).length; });
        const percPresencaMedia = (membros.length && totalReunioes) ? Math.round((somaPres / (membros.length * totalReunioes)) * 100) : 0;
        const rpm = document.getElementById("relPresencaMedia");
        if (rpm) rpm.textContent = percPresencaMedia + "%";
        let somaProg = 0;
        membros.forEach(d => {
            const req = REQUISITOS_POR_CLASSE[d.classe] || [];
            const conc = (progressos[String(d.id)] || []).length;
            if (req.length) somaProg += (conc / req.length) * 100;
        });
        const percProgressoMedio = membros.length ? Math.round(somaProg / membros.length) : 0;
        const rprm = document.getElementById("relProgressoMedio");
        if (rprm) rprm.textContent = percProgressoMedio + "%";
        const rp = document.getElementById("relatorioPresencas");
        if (rp) rp.innerHTML = membros.length
            ? membros.map(d => {
                const pres = presencas.filter(p => p.presentes.includes(d.id)).length;
                const perc = totalReunioes ? Math.round((pres / totalReunioes) * 100) : 0;
                return `<div class="distribuicao-item"><strong style="width:180px;">${d.nome}</strong><div class="barra"><div class="barra-fill" style="width:${perc}%;"></div></div><span>${pres}/${totalReunioes} (${perc}%)</span></div>`;
            }).join("")
            : '<p class="muted">Nenhum membro na unidade.</p>';
        const rpr = document.getElementById("relatorioProgressos");
        if (rpr) rpr.innerHTML = membros.length
            ? membros.map(d => {
                const req = REQUISITOS_POR_CLASSE[d.classe] || [];
                const conc = (progressos[String(d.id)] || []).length;
                const perc = req.length ? Math.round((conc / req.length) * 100) : 0;
                return `<div class="distribuicao-item"><strong style="width:180px;">${d.nome}</strong><div class="barra"><div class="barra-fill" style="width:${perc}%;"></div></div><span>${conc}/${req.length} (${perc}%)</span></div>`;
            }).join("")
            : '<p class="muted">Nenhum membro na unidade.</p>';
    }

    renderInicioConselheiro();
}

// ======================================================
// PAINEL DOS PAIS
// ======================================================
if (document.body.dataset.page === "pais") {
    const sessao = protegerPagina("pai");
    let desbravador = null;
    if (sessao) {
        desbravador = getDB("desbravadores").find(d => d.id === sessao.desbravadorId) || null;
        const userNameEl = document.getElementById("userName");
        if (userNameEl) userNameEl.textContent = desbravador && desbravador.nomePai ? desbravador.nomePai : "Família";
    }

    const navItems = document.querySelectorAll(".sidebar .nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", function() {
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
            const tab = item.dataset.tab;
            const sec = document.getElementById("tab-" + tab);
            if (sec) sec.classList.add("active");
            const pt = document.getElementById("pageTitle");
            if (pt) pt.textContent = item.dataset.title || "Painel dos Pais";
            const sb = document.getElementById("sidebar");
            if (sb) sb.classList.remove("open");

            if (tab === "inicio") renderInicioPai();
            if (tab === "desempenho") renderGraficos();
            if (tab === "progresso") renderProgressoClasse();
            if (tab === "presencas") renderPresencasPai();
            if (tab === "calendario") renderCalendarioPai();
            if (tab === "avisos") renderAvisosPai();
            if (tab === "documentos") renderDocumentosPai();
        });
    });

    function renderInfoDesbravador() {
        const container = document.getElementById("infoDesbravador");
        if (!container) return;
        if (!desbravador) { container.innerHTML = '<p class="muted">Nenhum desbravador vinculado.</p>'; return; }
        container.innerHTML = `
            <div class="info-linha"><strong>Nome:</strong> ${desbravador.nome}</div>
            <div class="info-linha"><strong>Nascimento:</strong> ${formatarData(desbravador.nascimento)}</div>
            <div class="info-linha"><strong>Classe:</strong> ${desbravador.classe}</div>
            <div class="info-linha"><strong>Unidade:</strong> ${desbravador.unidade}</div>
            <div class="info-linha"><strong>Responsável:</strong> ${desbravador.nomePai || "-"}</div>
            <div class="info-linha"><strong>Telefone:</strong> ${desbravador.telefonePai || "-"}</div>`;
    }
    function renderInicioPai() {
        if (!desbravador) return;
        const requisitos = REQUISITOS_POR_CLASSE[desbravador.classe] || [];
        const concluidos = (getDB("progressos")[String(desbravador.id)] || []);
        const percentual = requisitos.length > 0 ? Math.round((concluidos.length / requisitos.length) * 100) : 0;
        const presencas = getDB("presencas").filter(p => p.presentes.includes(desbravador.id)).length;
        const hojeStr = new Date().toISOString().split("T")[0];
        const futuros = getDB("eventos").filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        const saud = document.getElementById("saudacaoPais");
        if (saud) saud.textContent = "Olá, " + (desbravador.nomePai ? desbravador.nomePai.split(" ")[0] : "Família") + "!";
        const rfn = document.getElementById("resumoFilhoNome");
        if (rfn) rfn.textContent = desbravador.nome;
        const rfu = document.getElementById("resumoFilhoUnidade");
        if (rfu) rfu.textContent = "Unidade: " + desbravador.unidade;
        const ip = document.getElementById("inicioProgresso");
        const ipr = document.getElementById("inicioPresencas");
        const ie = document.getElementById("inicioEventos");
        const ia = document.getElementById("inicioAvisos");
        if (ip) ip.textContent = percentual + "%";
        if (ipr) ipr.textContent = presencas;
        if (ie) ie.textContent = futuros.length;
        if (ia) ia.textContent = avisos.length;
        const pro = document.getElementById("inicioProximaReuniao");
        if (pro) pro.innerHTML = futuros.length
            ? `<div class="historico-item"><strong>${formatarData(futuros[0].data)}</strong> — ${futuros[0].titulo}${futuros[0].local ? ' ('+futuros[0].local+')' : ''}</div>`
            : '<p class="muted">Nenhuma reunião agendada.</p>';
        const ua = document.getElementById("inicioUltimoAviso");
        if (ua) ua.innerHTML = avisos.length
            ? `<div class="aviso-item"><h4>${avisos[0].titulo}</h4><div class="aviso-data">📅 ${formatarData(avisos[0].data)}</div><p>${avisos[0].texto}</p></div>`
            : '<p class="muted">Nenhum aviso no momento.</p>';
    }
    function renderProgressoClasse() {
        const container = document.getElementById("progressoClasse");
        if (!container || !desbravador) return;
        const classe = desbravador.classe || "Amigo";
        const requisitos = REQUISITOS_POR_CLASSE[classe] || [];
        const concluidos = getDB("progressos")[String(desbravador.id)] || [];
        const total = requisitos.length;
        const feitos = concluidos.length;
        const percentual = total > 0 ? Math.round((feitos / total) * 100) : 0;
        const cor = percentual < 30 ? "#dc2626" : percentual < 70 ? "#ea580c" : "#16a34a";
        let html = `<div style="margin-bottom:15px;"><div style="display:flex;justify-content:space-between;margin-bottom:6px;font-weight:700;"><span>Classe: ${classe}</span><span>${feitos} de ${total} (${percentual}%)</span></div><div style="background:#e2e8f0;border-radius:20px;height:16px;overflow:hidden;"><div style="background:${cor};height:100%;width:${percentual}%;transition:width .4s;"></div></div></div><ul style="list-style:none;">`;
        requisitos.forEach(function(req, i) {
            const feito = concluidos.includes(i);
            html += `<li style="padding:10px 0;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;"><span style="font-size:18px;">${feito ? "✅" : "⬜"}</span><span style="${feito ? "text-decoration:line-through;color:#94a3b8;" : ""}">${req}</span></li>`;
        });
        html += "</ul>";
        container.innerHTML = html;
    }
    function renderPresencasPai() {
        const container = document.getElementById("presencasPai");
        if (!container || !desbravador) return;
        const presencas = getDB("presencas").filter(p => p.presentes.includes(desbravador.id)).sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = presencas.length
            ? presencas.map(p => `<div class="info-linha"><span class="badge badge-presente">Presente</span> &nbsp; ${formatarData(p.data)}</div>`).join("")
            : '<p class="muted">Nenhuma presença registrada ainda.</p>';
    }
    function renderCalendarioPai() {
        const container = document.getElementById("calendarioPai");
        if (!container) return;
        const hojeStr = new Date().toISOString().split("T")[0];
        const futuros = getDB("eventos").filter(e => e.data >= hojeStr).sort((a,b) => a.data.localeCompare(b.data));
        container.innerHTML = futuros.length
            ? futuros.map(e => `<div class="info-linha"><strong>${formatarData(e.data)}</strong> ${e.titulo} ${e.local ? `— ${e.local}` : ""}</div>`).join("")
            : '<p class="muted">Nenhuma reunião agendada.</p>';
    }
    function renderAvisosPai() {
        const container = document.getElementById("avisosPai");
        if (!container) return;
        const avisos = getDB("avisos").sort((a,b) => b.data.localeCompare(a.data));
        container.innerHTML = avisos.length
            ? avisos.map(a => `<div class="aviso-item"><h4>${a.titulo}</h4><div class="aviso-data">📅 ${formatarData(a.data)}${a.autor ? ' • por ' + a.autor : ''}</div><p>${a.texto}</p></div>`).join("")
            : '<p class="muted">Nenhum aviso no momento.</p>';
    }
    function renderDocumentosPai() {
        const container = document.getElementById("documentosPai");
        if (!container || !desbravador) return;
        const hojeStr = new Date().toISOString().split("T")[0];
        const limite = new Date(); limite.setDate(limite.getDate() + 30);
        const limiteStr = limite.toISOString().split("T")[0];
        function statusDoc(data, nome) {
            if (!data) return `<div class="info-linha"><strong>${nome}:</strong> <span class="status-vencido">Não informado</span></div>`;
            if (data < hojeStr) return `<div class="info-linha"><strong>${nome}:</strong> <span class="status-vencido">Vencido em ${formatarData(data)}</span></div>`;
            if (data <= limiteStr) return `<div class="info-linha"><strong>${nome}:</strong> <span class="status-vencendo">Vence em ${formatarData(data)}</span></div>`;
            return `<div class="info-linha"><strong>${nome}:</strong> <span class="status-ok">Válido até ${formatarData(data)}</span></div>`;
        }
        container.innerHTML = statusDoc(desbravador.validadeFicha, "Ficha Médica") + statusDoc(desbravador.validadeSeguro, "Seguro");

        const docs = getDB("documentos").filter(d => d.desbravadorId === desbravador.id)
            .sort((a,b) => (b.dataUpload || "").localeCompare(a.dataUpload || ""));
        if (docs.length) {
            container.innerHTML += `<div style="margin-top:15px;"><h4 style="margin-bottom:8px;color:var(--navy);">📎 Documentos anexados</h4>` +
                docs.map(d => {
                    const icon = d.arquivo ? "📎" : (d.link ? "🔗" : "📄");
                    const acao = d.arquivo
                        ? `<a href="${d.arquivo}" target="_blank" style="color:var(--blue);font-weight:600;">Abrir</a>`
                        : (d.link ? `<a href="${d.link}" target="_blank" style="color:var(--blue);font-weight:600;">Abrir link</a>` : "");
                    return `<div class="doc-item"><div class="doc-icon">${icon}</div><div class="doc-info"><h4>${d.tipo}</h4><p>Enviado em ${formatarData(d.dataUpload)}${d.validade ? ' • Válido até ' + formatarData(d.validade) : ''}</p></div><div class="doc-actions">${acao}</div></div>`;
                }).join("") + `</div>`;
        }
    }
    function renderGraficos() {
        if (typeof Chart === "undefined" || !desbravador) return;
        const requisitos = REQUISITOS_POR_CLASSE[desbravador.classe] || [];
        const concluidos = getDB("progressos")[String(desbravador.id)] || [];
        const feitosReq = concluidos.length;
        const totalReq = requisitos.length;
        const faltamReq = totalReq - feitosReq;
        const ctx1 = document.getElementById("graficoProgresso");
        if (ctx1) {
            if (ctx1.chartInstance) ctx1.chartInstance.destroy();
            ctx1.chartInstance = new Chart(ctx1, {
                type: "doughnut",
                data: { labels: ["Concluído", "Falta"], datasets: [{ data: [feitosReq, faltamReq], backgroundColor: ["#facc15", "#e2e8f0"], borderWidth: 0 }] },
                options: { cutout: "72%", plugins: { legend: { position: "bottom" } } }
            });
        }
        const todasPresencas = getDB("presencas");
        const totalReunioes = todasPresencas.length;
        const presentes = todasPresencas.filter(p => p.presentes.includes(desbravador.id)).length;
        const faltas = totalReunioes - presentes;
        const ctx2 = document.getElementById("graficoPresenca");
        if (ctx2) {
            if (ctx2.chartInstance) ctx2.chartInstance.destroy();
            ctx2.chartInstance = new Chart(ctx2, {
                type: "bar",
                data: { labels: ["Presenças", "Faltas"], datasets: [{ data: [presentes, faltas], backgroundColor: ["#facc15", "#dc2626"], borderRadius: 6 }] },
                options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
            });
        }
        const hojeD = new Date();
        const meses = [];
        const dadosPresenca = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(hojeD.getFullYear(), hojeD.getMonth() - i, 1);
            const chaveMes = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
            const nomeMes = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"][d.getMonth()];
            meses.push(nomeMes + "/" + String(d.getFullYear()).slice(2));
            const presencasNoMes = todasPresencas.filter(p => p.data.indexOf(chaveMes) === 0);
            const presencasDoDesbravador = presencasNoMes.filter(p => p.presentes.includes(desbravador.id));
            const percentual = presencasNoMes.length > 0 ? Math.round((presencasDoDesbravador.length / presencasNoMes.length) * 100) : 0;
            dadosPresenca.push(percentual);
        }
        const ctx3 = document.getElementById("graficoEvolucao");
        if (ctx3) {
            if (ctx3.chartInstance) ctx3.chartInstance.destroy();
            ctx3.chartInstance = new Chart(ctx3, {
                type: "line",
                data: { labels: meses, datasets: [{ label: "% de presença", data: dadosPresenca, borderColor: "#0b1120", backgroundColor: "rgba(11,17,32,0.12)", fill: true, tension: 0.3, pointBackgroundColor: "#facc15", pointRadius: 5 }] },
                options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100, ticks: { callback: v => v + "%" } } } }
            });
        }
    }

    renderInfoDesbravador();
    renderInicioPai();
    renderProgressoClasse();
    renderPresencasPai();
    renderCalendarioPai();
    renderAvisosPai();
    renderDocumentosPai();
}