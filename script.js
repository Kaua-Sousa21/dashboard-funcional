const entregas = [
  { id: 301, transportadora: "RotaMax", regiao: "Sudeste", prazo: 3, real: 7 },
  { id: 302, transportadora: "ViaCargo", regiao: "Sul", prazo: 5, real: 5 },
  { id: 303, transportadora: "FlashLog", regiao: "Nordeste", prazo: 4, real: 9 },
  { id: 304, transportadora: "RotaMax", regiao: "Norte", prazo: 6, real: 4 },
  { id: 305, transportadora: "ViaCargo", regiao: "Centro-Oeste", prazo: 2, real: 6 },
  { id: 306, transportadora: "FlashLog", regiao: "Sul", prazo: 5, real: 12 },
  { id: 307, transportadora: "RotaMax", regiao: "Sul", prazo: 6, real: 9 },
  { id: 308, transportadora: "ViaCargo", regiao: "Sudeste", prazo: 3, real: 4 },
  { id: 309, transportadora: "FlashLog", regiao: "Norte", prazo: 5, real: 5 },
  { id: 310, transportadora: "ViaCargo", regiao: "Nordeste", prazo: 4, real: 8 }
];

let graficoTransportadora;
let graficoRegiao;

const filtroRegiao = document.getElementById("filtroRegiao");
const filtroTransportadora = document.getElementById("filtroTransportadora");

function preencherFiltros() {
  const regioes = [...new Set(entregas.map(e => e.regiao))];
  const transportadoras = [...new Set(entregas.map(e => e.transportadora))];

  regioes.forEach(regiao => {
    filtroRegiao.innerHTML += `<option value="${regiao}">${regiao}</option>`;
  });

  transportadoras.forEach(t => {
    filtroTransportadora.innerHTML += `<option value="${t}">${t}</option>`;
  });
}

function filtrarDados() {
  const regiao = filtroRegiao.value;
  const transportadora = filtroTransportadora.value;

  return entregas.filter(e => {
    return (regiao === "todos" || e.regiao === regiao) &&
           (transportadora === "todos" || e.transportadora === transportadora);
  });
}

function atualizarDashboard() {
  const dados = filtrarDados();

  const atrasadas = dados.filter(e => e.real > e.prazo);
  const maiorAtraso = dados.reduce((maior, e) => {
    const atraso = e.real - e.prazo;
    return atraso > maior ? atraso : maior;
  }, 0);

  document.getElementById("totalEntregas").textContent = dados.length;
  document.getElementById("entregasAtrasadas").textContent = atrasadas.length;
  document.getElementById("percentualAtraso").textContent =
    dados.length ? ((atrasadas.length / dados.length) * 100).toFixed(1) + "%" : "0%";
  document.getElementById("maiorAtraso").textContent = maiorAtraso + " dias";

  atualizarTabela(dados);
  atualizarGraficos(dados);
}

function atualizarTabela(dados) {
  const tabela = document.getElementById("tabelaEntregas");
  tabela.innerHTML = "";

  dados
    .sort((a, b) => (b.real - b.prazo) - (a.real - a.prazo))
    .forEach(e => {
      const atrasada = e.real > e.prazo;

      tabela.innerHTML += `
        <tr class="${atrasada ? "critico" : ""}">
          <td>${e.id}</td>
          <td>${e.transportadora}</td>
          <td>${e.regiao}</td>
          <td>${e.prazo}</td>
          <td>${e.real}</td>
          <td class="${atrasada ? "status-atrasado" : "status-ok"}">
            ${atrasada ? "Atrasada" : "No prazo"}
          </td>
        </tr>
      `;
    });
}

function contarAtrasosPorCampo(dados, campo) {
  const resultado = {};

  dados.forEach(e => {
    if (!resultado[e[campo]]) {
      resultado[e[campo]] = 0;
    }

    if (e.real > e.prazo) {
      resultado[e[campo]]++;
    }
  });

  return resultado;
}

function atualizarGraficos(dados) {
  const atrasoTransportadora = contarAtrasosPorCampo(dados, "transportadora");
  const atrasoRegiao = contarAtrasosPorCampo(dados, "regiao");

  if (graficoTransportadora) graficoTransportadora.destroy();
  if (graficoRegiao) graficoRegiao.destroy();

  graficoTransportadora = new Chart(document.getElementById("graficoTransportadora"), {
    type: "bar",
    data: {
      labels: Object.keys(atrasoTransportadora),
      datasets: [{
        label: "Entregas atrasadas",
        data: Object.values(atrasoTransportadora),
        backgroundColor: "#7b2cbf"
      }]
    }
  });

  graficoRegiao = new Chart(document.getElementById("graficoRegiao"), {
    type: "pie",
    data: {
      labels: Object.keys(atrasoRegiao),
      datasets: [{
        label: "Atrasos por região",
        data: Object.values(atrasoRegiao),
        backgroundColor: ["#4b0082", "#7b2cbf", "#9d4edd", "#c77dff", "#e0aaff"]
      }]
    }
  });
}

filtroRegiao.addEventListener("change", atualizarDashboard);
filtroTransportadora.addEventListener("change", atualizarDashboard);

preencherFiltros();
atualizarDashboard();