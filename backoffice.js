const CONFIG = {
    owner: "mca8",
    repo: "esticaofoleagenda",
    branch: "main",
    file: "festas_general.json"
};

const meses = [
    "",
    "Janeiro",
    "Fevereiro",
    "Marco",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro"
];

let dados = {
    festas: []
};

let festaAtualIndex = null;
let novaFestaAberta = false;


// =====================================================
// TOKEN
// =====================================================

function carregarToken() {

    const token =
        localStorage.getItem("githubToken");

    const input =
        document.getElementById("githubToken");

    const content =
        document.getElementById("tokenContent");

    const status =
        document.getElementById("tokenStatus");

    const arrow =
        document.getElementById("tokenArrow");


    if (token) {

        input.value = token;

        status.innerHTML =
            '<i class="fa-solid fa-circle-check"></i> Guardado';

        content.classList.add("collapsed");

        arrow.classList.remove("open");

    } else {

        status.innerHTML = "";

        content.classList.remove("collapsed");

        arrow.classList.add("open");

    }
}

function toggleToken() {

    const content =
        document.getElementById("tokenContent");

    const arrow =
        document.getElementById("tokenArrow");

    content.classList.toggle("collapsed");

    arrow.classList.toggle("open");
}

function guardarToken() {

    const token =
        document
            .getElementById("githubToken")
            .value
            .trim();

    if (!token) {

        alert("Introduz o token GitHub.");

        return;
    }

    localStorage.setItem(
        "githubToken",
        token
    );

    document.getElementById("tokenStatus").innerHTML =
        '<i class="fa-solid fa-circle-check"></i> Guardado';

    document
        .getElementById("tokenContent")
        .classList
        .add("collapsed");

    document
        .getElementById("tokenArrow")
        .classList
        .remove("open");
}


// =====================================================
// CARREGAR JSON
// =====================================================

async function carregarJSON() {

    const status = document.getElementById("status");

    status.innerHTML = "A carregar agenda...";

    try {

        const response = await fetch(
            `festas_general.json?v=${Date.now()}`
        );

        if (!response.ok) {
            throw new Error("Erro ao carregar o JSON.");
        }

        dados = await response.json();

        if (!Array.isArray(dados.festas)) {
            dados.festas = [];
        }

        dados.festas.forEach(function(festa) {

            if (typeof festa.sound === "undefined") {
                festa.sound = false;
            }

        });

        ordenarFestas();
        renderLista();

        status.innerHTML = "";

    } catch (erro) {

        console.error(erro);

        status.innerHTML =
            "❌ Erro ao carregar agenda.";
    }
}


// =====================================================
// LISTA MINIMALISTA
// =====================================================

function renderLista() {

    const container =
        document.getElementById("listaFestas");

    container.innerHTML = "";

    dados.festas.forEach(function(festa, index) {

        const item = document.createElement("div");

        item.className = "festa-item";

        const nomeMes =
            festa.month === "Marco"
                ? "Março"
                : festa.month;

        let horaTexto = "Hora não definida";

        if (Number(festa.hour) !== 0) {

            const minutos =
                String(festa.min).padStart(2, "0");

            horaTexto =
                `${festa.hour}H${minutos}`;
        }

        item.innerHTML = `

            <div class="festa-info">

                <div class="festa-number">
                    Festa - ${index + 1}
                </div>

                <div class="festa-data">
                    ${festa.day} ${nomeMes} · ${horaTexto}
                </div>

                <div class="festa-local">
                    ${escapeHTML(festa.local)}
                </div>

                ${festa.localDistrict ? `
                    <div class="festa-district">
                        ${escapeHTML(festa.localDistrict)}
                    </div>
                ` : ""}


            </div>

            <div class="festa-edit">
                <i class="fa-solid fa-chevron-right"></i>
            </div>

        `;

        item.addEventListener("click", function() {
            editarFesta(index);
        });

        container.appendChild(item);
    });
    atualizarResumo();
}



// =====================================================
// EDITAR
// =====================================================

function editarFesta(index) {

    festaAtualIndex = index;
    novaFestaAberta = false;

    const festa = dados.festas[index];

    document.getElementById("modalTitle").innerText =
        "Editar Festa";

    document.getElementById("editLocal").value =
        festa.local || "";

    document.getElementById("editLocalDistrict").value =
        festa.localDistrict || "";

    document.getElementById("editDay").value =
        festa.day || "";

    document.getElementById("editMonth").value =
        festa.month_number || 1;

    document.getElementById("editHour").value =
        festa.hour ?? 0;

    document.getElementById("editMin").value =
        festa.min ?? 0;

    document.getElementById("editDinner").value =
        festa.dinner ?? 0;

    document.getElementById("editSound").value =
        festa.sound === true ? "true" : "false";

    document.getElementById("editValue").value =
        festa.value ?? 0;

    document.getElementById("editObs").value =
        festa.obs || "";

    document.getElementById("btnEliminar").style.display =
        "block";

    abrirModal();
}


// =====================================================
// NOVA FESTA
// =====================================================

function novaFesta() {

    festaAtualIndex = null;
    novaFestaAberta = true;

    document.getElementById("modalTitle").innerText =
        "Nova Festa";

    document.getElementById("editLocal").value = "";

    document.getElementById("editLocalDistrict").value = "";

    document.getElementById("editDay").value = "";

    document.getElementById("editMonth").value =
        new Date().getMonth() + 1;

    document.getElementById("editHour").value = 0;

    document.getElementById("editMin").value = 0;

    document.getElementById("editDinner").value = 0;

    document.getElementById("editSound").value = "false";

    document.getElementById("editValue").value = 0;

    document.getElementById("editObs").value = "";

    document.getElementById("btnEliminar").style.display =
        "none";

    abrirModal();
}


// =====================================================
// GUARDAR MODAL
// =====================================================

function guardarModal() {

    const local = document
        .getElementById("editLocal")
        .value
        .trim();

    const localDistrict = document
        .getElementById("editLocalDistrict")
        .value
        .trim();

    const day = document
        .getElementById("editDay")
        .value;

    const monthNumber = Number(
        document.getElementById("editMonth").value
    );

    if (!local) {
        alert("Indica o local.");
        return;
    }

    if (!day || Number(day) < 1 || Number(day) > 31) {
        alert("Indica um dia válido.");
        return;
    }

    // Preservar os campos existentes ao editar
    const festaAnterior = novaFestaAberta
        ? {}
        : dados.festas[festaAtualIndex];

    const festa = {

        ...festaAnterior,

        local: local,

        localDistrict: localDistrict,

        day: String(day),

        month: meses[monthNumber],

        month_number: monthNumber,

        dinner: Number(
            document.getElementById("editDinner").value
        ),

        hour: Number(
            document.getElementById("editHour").value
        ),

        min: Number(
            document.getElementById("editMin").value
        ),

        fat: festaAnterior.fat ?? 1,

        value: Number(
            document.getElementById("editValue").value
        ),

        sound:
            document.getElementById("editSound").value
            === "true",

        obs: document
            .getElementById("editObs")
            .value
            .trim()

    };

    if (novaFestaAberta) {

        dados.festas.push(festa);

    } else {

        dados.festas[festaAtualIndex] = festa;

    }

    ordenarFestas();
    renderLista();
    fecharModal();
}


// =====================================================
// ELIMINAR
// =====================================================

function eliminarFestaAtual() {

    if (festaAtualIndex === null) {
        return;
    }

    const festa = dados.festas[festaAtualIndex];

    const confirmar = confirm(
        `Eliminar a festa de ${festa.local}?`
    );

    if (!confirmar) {
        return;
    }

    dados.festas.splice(festaAtualIndex, 1);

    ordenarFestas();
    renderLista();
    fecharModal();
}


// =====================================================
// MODAL
// =====================================================

function abrirModal() {

    document
        .getElementById("modalOverlay")
        .classList
        .add("active");

    document.body.style.overflow = "hidden";
}


function fecharModal() {

    document
        .getElementById("modalOverlay")
        .classList
        .remove("active");

    document.body.style.overflow = "";

    festaAtualIndex = null;
    novaFestaAberta = false;
}


// =====================================================
// ORDENAR
// =====================================================

function ordenarFestas() {

    dados.festas.sort(function(a, b) {

        if (
            Number(a.month_number) !==
            Number(b.month_number)
        ) {

            return (
                Number(a.month_number) -
                Number(b.month_number)
            );
        }

        return Number(a.day) - Number(b.day);
    });
}


// =====================================================
// BASE64
// =====================================================

function paraBase64(texto) {

    const bytes = new TextEncoder().encode(texto);

    let binary = "";

    bytes.forEach(function(byte) {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary);
}


// =====================================================
// GUARDAR NO GITHUB
// =====================================================

async function guardarGitHub() {

    const token = document
        .getElementById("githubToken")
        .value
        .trim();

    const status =
        document.getElementById("status");

    if (!token) {

        alert("Introduz o token GitHub.");

        return;
    }

    status.innerHTML =
        "⏳ A guardar alterações...";

    const apiURL =
        `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/contents/${CONFIG.file}`;

    try {

        const atual = await fetch(
            `${apiURL}?ref=${CONFIG.branch}&t=${Date.now()}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept:
                        "application/vnd.github+json"
                }
            }
        );

        if (!atual.ok) {

            const erroAtual =
                await atual.json();

            throw new Error(
                erroAtual.message ||
                "Não foi possível obter o ficheiro atual."
            );
        }

        const ficheiroAtual =
            await atual.json();

        ordenarFestas();

        const novoJSON =
            JSON.stringify(
                dados,
                null,
                4
            );

        const response = await fetch(
            apiURL,
            {
                method: "PUT",

                headers: {
                    Authorization:
                        `Bearer ${token}`,

                    Accept:
                        "application/vnd.github+json",

                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    message:
                        "Atualização da agenda Estica o Fole",

                    content:
                        paraBase64(novoJSON),

                    sha:
                        ficheiroAtual.sha,

                    branch:
                        CONFIG.branch
                })
            }
        );

        if (!response.ok) {

            const erro =
                await response.json();

            throw new Error(
                erro.message ||
                "Erro ao guardar."
            );
        }

        status.innerHTML =
            "✅ Agenda guardada com sucesso!";

        setTimeout(function() {
            status.innerHTML = "";
        }, 4000);

    } catch (erro) {

        console.error(erro);

        status.innerHTML =
            "❌ " + erro.message;
    }
}


// =====================================================
// ESCAPE HTML
// =====================================================

function escapeHTML(texto) {

    const div =
        document.createElement("div");

    div.textContent = texto || "";

    return div.innerHTML;
}


// =====================================================
// FECHAR MODAL AO CLICAR FORA
// =====================================================

document
    .getElementById("modalOverlay")
    .addEventListener("click", function(event) {

        if (event.target === this) {
            fecharModal();
        }

    });

const PIN_RESUMO = "2040";

let resumoDesbloqueado = false;


function toggleResumo() {

    document
        .getElementById("resumoContent")
        .classList.toggle("collapsed");

    document
        .getElementById("resumoArrow")
        .classList.toggle("open");

}


function desbloquearResumo() {

    const pin = document
        .getElementById("resumoPin")
        .value
        .trim();

    if (pin !== PIN_RESUMO) {

        alert("PIN incorreto.");

        return;
    }

    resumoDesbloqueado = true;

    document
        .getElementById("resumoLogin")
        .classList.add("collapsed");

    document
        .getElementById("resumoDados")
        .classList.remove("collapsed");

    document.getElementById("resumoPin").value = "";

    atualizarResumo();

}


function bloquearResumo() {

    resumoDesbloqueado = false;

    document
        .getElementById("resumoLogin")
        .classList.remove("collapsed");

    document
        .getElementById("resumoDados")
        .classList.add("collapsed");

    document
        .getElementById("resumoContent")
        .classList.add("collapsed");

    document
        .getElementById("resumoArrow")
        .classList.remove("open");

}
function atualizarResumo() {

    if (!resumoDesbloqueado) return;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const ano = hoje.getFullYear();

    let feitas = 0;
    let pendentes = 0;
    let valorTotal = 0;

    dados.festas.forEach(function (festa) {

        const dataFesta = new Date(
            ano,
            Number(festa.month_number) - 1,
            Number(festa.day)
        );

        if (dataFesta < hoje) {
            feitas++;
        } else {
            pendentes++;
        }

        valorTotal += Number(festa.value) || 0;

    });

    document.getElementById("totalFeitas").innerText =
        feitas;

    document.getElementById("totalPendentes").innerText =
        pendentes;

    document.getElementById("totalFestas").innerText =
        dados.festas.length;

    document.getElementById("valorTotal").innerText =
        formatarEuro(valorTotal);

}


function formatarEuro(valor) {

    return valor.toLocaleString("pt-PT", {
        style: "currency",
        currency: "EUR"
    });

}


// =====================================================
// INICIAR
// =====================================================

carregarToken();
carregarJSON();
