// ============================================================================
// MISSÃO NO SISTEMA SOLAR - Lógica principal do jogo
// Autor: Aquiles Miguel de Almeida Bortoloto (9B)
// ============================================================================

// Banco com 10 desafios sobre os planetas do Sistema Solar (dificuldade crescente)
const DESAFIOS = [
  {
    pergunta: "Qual é o planeta mais próximo do Sol?",
    opcoes: ["Mercúrio", "Marte", "Netuno"],
    correta: 0,
    acao: "correndo", // "correndo" = portal livre, "pulando" = barreira baixa, "agachado" = laser alto
    explicacao: "Mercúrio é o primeiro planeta a partir do Sol, por isso dá a volta nele em apenas 88 dias!"
  },
  {
    pergunta: "Em qual planeta nós vivemos, conhecido como Planeta Azul?",
    opcoes: ["Vênus", "Terra", "Saturno"],
    correta: 1,
    acao: "correndo",
    explicacao: "A Terra tem cerca de 70% da superfície coberta por água líquida, parecendo azul do espaço."
  },
  {
    pergunta: "Qual planeta é famoso pelos seus grandes anéis brilhantes?",
    opcoes: ["Mercúrio", "Marte", "Saturno"],
    correta: 2,
    acao: "pulando",
    explicacao: "Saturno possui anéis gigantes feitos de bilhões de pedaços de gelo e rocha."
  },
  {
    pergunta: "Qual é o Planeta Vermelho, vizinho da Terra?",
    opcoes: ["Marte", "Júpiter", "Urano"],
    correta: 0,
    acao: "agachado",
    explicacao: "Marte tem essa cor avermelhada por causa do óxido de ferro (ferrugem) em seu solo."
  },
  {
    pergunta: "Qual é o maior planeta de todo o Sistema Solar?",
    opcoes: ["Netuno", "Júpiter", "Vênus"],
    correta: 1,
    acao: "pulando",
    explicacao: "Júpiter é um gigante gasoso tão grande que caberiam mais de 1.300 Terras dentro dele!"
  },
  {
    pergunta: "Qual planeta é o mais quente do Sistema Solar por causa do efeito estufa?",
    opcoes: ["Mercúrio", "Marte", "Vênus"],
    correta: 2,
    acao: "agachado",
    explicacao: "Mesmo sendo o segundo planeta, Vênus tem uma atmosfera densa de gás carbônico que retém muito calor."
  },
  {
    pergunta: "Qual planeta mais distante do Sol tem ventos supersônicos e cor azul intensa?",
    opcoes: ["Netuno", "Saturno", "Terra"],
    correta: 0,
    acao: "pulando",
    explicacao: "Netuno é o oitavo planeta e possui os ventos mais fortes do Sistema Solar, passando de 2.000 km/h."
  },
  {
    pergunta: "Qual gigante de gelo gira 'deitado' de lado em sua órbita?",
    opcoes: ["Júpiter", "Urano", "Mercúrio"],
    correta: 1,
    acao: "agachado",
    explicacao: "O eixo de rotação de Urano é inclinado em quase 98 graus, fazendo ele rolar como uma bola."
  },
  {
    pergunta: "Qual planeta possui o maior vulcão conhecido, o Monte Olimpo?",
    opcoes: ["Vênus", "Urano", "Marte"],
    correta: 2,
    acao: "pulando",
    explicacao: "O Monte Olimpo em Marte tem cerca de 21 km de altura — quase três vezes o Monte Everest!"
  },
  {
    pergunta: "Qual planeta tem uma tempestade gigante chamada Grande Mancha Vermelha?",
    opcoes: ["Júpiter", "Netuno", "Saturno"],
    correta: 0,
    acao: "agachado",
    explicacao: "A Grande Mancha Vermelha de Júpiter é uma tempestade anticiclônica observada há séculos."
  }
];

// Estado atual da partida
let jogoAtivo = false;
let rodadaAtual = 0;
let vidas = 3;
let pontos = 0;
let tempoInicioPartida = 0;

// Posição e movimento do astronauta
let pistaAtual = 1; // 0 = esquerda, 1 = meio, 2 = direita
let estadoAstronauta = "correndo"; // "correndo", "pulando", "agachado"
let timerAcaoVertical = null;

// Controle da descida dos obstáculos
let posicaoY = -110;
let velocidadeBase = 2.4; // Pixels por quadro (aumenta a cada rodada!)
let quadroAnimacao = null;
let rodadaResolvida = false;

// Referências aos elementos da tela (HTML)
const containerJogo = document.getElementById("containerJogo");
const textoRodada = document.getElementById("textoRodada");
const valorVidas = document.getElementById("valorVidas");
const valorPontos = document.getElementById("valorPontos");
const etiquetaAcao = document.getElementById("etiquetaAcao");
const textoPergunta = document.getElementById("textoPergunta");

const areaPista = document.getElementById("areaPista");
const linhaObstaculos = document.getElementById("linhaObstaculos");
const jogador = document.getElementById("jogador");
const emojiJogador = document.getElementById("emojiJogador");
const textoEstadoJogador = document.getElementById("textoEstadoJogador");

const avisoFeedback = document.getElementById("avisoFeedback");
const tituloFeedback = document.getElementById("tituloFeedback");
const explicacaoFeedback = document.getElementById("explicacaoFeedback");

const telaInicio = document.getElementById("telaInicio");
const telaFim = document.getElementById("telaFim");
const tituloFim = document.getElementById("tituloFim");
const resumoFinal = document.getElementById("resumoFinal");
const patenteJogador = document.getElementById("patenteJogador");
const listaRecordes = document.getElementById("listaRecordes");

// ============================================================================
// CONTRATO DE COMUNICAÇÃO COM O PORTAL DA ESCOLA
// ============================================================================
function notificarPortal(mensagem) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(mensagem, "*");
  }
}

function enviarAlturaParaPortal() {
  const altura = document.documentElement.scrollHeight;
  notificarPortal({ type: "vrgame:resize", height: altura });
}

function aplicarTema(tema) {
  const botaoTema = document.getElementById("botaoTema");
  if (tema === "light" || tema === "claro") {
    document.body.classList.add("tema-claro");
    botaoTema.textContent = "☀️";
  } else {
    document.body.classList.remove("tema-claro");
    botaoTema.textContent = "🌙";
  }
  enviarAlturaParaPortal();
}

// Escuta mensagens vindas do portal (tema e tela cheia)
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    aplicarTema(dados.theme || dados.value);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    setTimeout(enviarAlturaParaPortal, 150);
  }
});

window.addEventListener("resize", enviarAlturaParaPortal);

// ============================================================================
// CONTROLES DO ASTRONAUTA (Pistas, Pulo e Agachar)
// ============================================================================
function moverPista(direcao) {
  if (!jogoAtivo) return;
  pistaAtual = Math.max(0, Math.min(2, pistaAtual + direcao));
  jogador.setAttribute("data-pista", String(pistaAtual));

  const nomesPistas = ["esquerda", "meio", "direita"];
  jogador.setAttribute("aria-label", `Astronauta na pista da ${nomesPistas[pistaAtual]}`);
}

function executarAcaoVertical(novaAcao) {
  if (!jogoAtivo) return;

  clearTimeout(timerAcaoVertical);
  estadoAstronauta = novaAcao;
  jogador.setAttribute("data-estado", novaAcao);

  if (novaAcao === "pulando") {
    emojiJogador.textContent = "🚀";
    textoEstadoJogador.textContent = "PULANDO!";
  } else if (novaAcao === "agachado") {
    emojiJogador.textContent = "🛡️";
    textoEstadoJogador.textContent = "AGACHADO!";
  }

  // Volta a correr depois de 950 milissegundos
  timerAcaoVertical = setTimeout(() => {
    estadoAstronauta = "correndo";
    jogador.setAttribute("data-estado", "correndo");
    emojiJogador.textContent = "🧑‍🚀";
    textoEstadoJogador.textContent = "CORRENDO";
  }, 950);
}

// Teclado (Setas ou WASD)
window.addEventListener("keydown", (evento) => {
  if (!jogoAtivo) return;

  if (evento.key === "ArrowLeft" || evento.key === "a" || evento.key === "A") {
    evento.preventDefault();
    moverPista(-1);
  } else if (evento.key === "ArrowRight" || evento.key === "d" || evento.key === "D") {
    evento.preventDefault();
    moverPista(1);
  } else if (evento.key === "ArrowUp" || evento.key === "w" || evento.key === "W" || evento.key === " ") {
    evento.preventDefault();
    executarAcaoVertical("pulando");
  } else if (evento.key === "ArrowDown" || evento.key === "s" || evento.key === "S") {
    evento.preventDefault();
    executarAcaoVertical("agachado");
  }
});

// Botões na tela (celular e mouse)
document.getElementById("btnEsquerda").addEventListener("click", () => moverPista(-1));
document.getElementById("btnDireita").addEventListener("click", () => moverPista(1));
document.getElementById("btnPular").addEventListener("click", () => executarAcaoVertical("pulando"));
document.getElementById("btnAgachar").addEventListener("click", () => executarAcaoVertical("agachado"));

// Botão de alternar tema claro/escuro
document.getElementById("botaoTema").addEventListener("click", () => {
  const estaClaro = document.body.classList.contains("tema-claro");
  aplicarTema(estaClaro ? "escuro" : "claro");
});

// ============================================================================
// FLUXO DAS RODADAS E COLISÃO
// ============================================================================
function atualizarPlacarTopo() {
  textoRodada.textContent = `Rodada ${Math.min(rodadaAtual + 1, DESAFIOS.length)} de ${DESAFIOS.length}`;
  valorVidas.textContent = "❤️".repeat(Math.max(0, vidas)) || "💔";
  valorPontos.textContent = String(pontos);
}

function prepararRodada() {
  if (rodadaAtual >= DESAFIOS.length || vidas <= 0) {
    finalizarJogo();
    return;
  }

  rodadaResolvida = false;
  posicaoY = -100;
  linhaObstaculos.style.top = `${posicaoY}px`;

  // Aumenta a velocidade a cada rodada para ficar mais emocionante
  velocidadeBase = 2.3 + rodadaAtual * 0.32;

  const desafio = DESAFIOS[rodadaAtual];
  textoPergunta.textContent = desafio.pergunta;

  if (desafio.acao === "pulando") {
    etiquetaAcao.textContent = "⚠️ PISTA CERTA + PULAR BARREIRA!";
  } else if (desafio.acao === "agachado") {
    etiquetaAcao.textContent = "⚠️ PISTA CERTA + AGACHAR SOB LASER!";
  } else {
    etiquetaAcao.textContent = "🚀 ENTRE NO PORTAL DO PLANETA CERTO";
  }

  // Configura os 3 portais da rodada
  for (let i = 0; i < 3; i++) {
    const portal = document.getElementById(`portal${i}`);
    const tipoTexto = document.getElementById(`tipo${i}`);
    const nomePlaneta = document.getElementById(`planeta${i}`);

    nomePlaneta.textContent = desafio.opcoes[i];
    portal.classList.remove("tipo-pular", "tipo-agachar");

    if (desafio.acao === "pulando") {
      portal.classList.add("tipo-pular");
      tipoTexto.textContent = "⬆️ PULE";
    } else if (desafio.acao === "agachado") {
      portal.classList.add("tipo-agachar");
      tipoTexto.textContent = "⬇️ AGACHE";
    } else {
      tipoTexto.textContent = "PORTAL";
    }
  }

  atualizarPlacarTopo();
}

function mostrarFeedbackRapido(acertou, explicacao) {
  avisoFeedback.classList.remove("oculto", "erro");
  if (!acertou) {
    avisoFeedback.classList.add("erro");
    tituloFeedback.textContent = "Ops! Você perdeu 1 vida";
  } else {
    tituloFeedback.textContent = "Mandou bem! +100 pontos";
  }
  explicacaoFeedback.textContent = explicacao;

  setTimeout(() => {
    avisoFeedback.classList.add("oculto");
  }, 2400);
}

function verificarPassagem() {
  const desafio = DESAFIOS[rodadaAtual];
  const planetaEscolhido = desafio.opcoes[pistaAtual];
  const planetaCorreto = desafio.opcoes[desafio.correta];

  const acertouPista = pistaAtual === desafio.correta;
  const acertouMovimento = desafio.acao === "correndo" || estadoAstronauta === desafio.acao;

  if (acertouPista && acertouMovimento) {
    // Ganha pontos base + bônus de velocidade
    pontos += 100 + rodadaAtual * 10;
    mostrarFeedbackRapido(true, desafio.explicacao);
  } else {
    vidas -= 1;
    let motivoErro = "";
    if (!acertouPista) {
      motivoErro = `Você foi para ${planetaEscolhido}, mas o certo era ${planetaCorreto}. `;
    } else if (desafio.acao === "pulando") {
      motivoErro = `Planeta certo (${planetaCorreto}), mas faltou PULAR a barreira! `;
    } else if (desafio.acao === "agachado") {
      motivoErro = `Planeta certo (${planetaCorreto}), mas faltou AGACHAR sob o laser! `;
    }
    mostrarFeedbackRapido(false, motivoErro + desafio.explicacao);
  }

  atualizarPlacarTopo();
  rodadaAtual += 1;
}

function loopPrincipal() {
  if (!jogoAtivo) return;

  posicaoY += velocidadeBase;
  linhaObstaculos.style.top = `${posicaoY}px`;

  // Altura em que os portais cruzam com o astronauta
  const alturaPista = areaPista.clientHeight;
  const linhaColisao = alturaPista - 115;

  if (!rodadaResolvida && posicaoY >= linhaColisao) {
    rodadaResolvida = true;
    verificarPassagem();
  }

  if (posicaoY > alturaPista + 20) {
    if (vidas <= 0 || rodadaAtual >= DESAFIOS.length) {
      finalizarJogo();
      return;
    }
    prepararRodada();
  }

  quadroAnimacao = requestAnimationFrame(loopPrincipal);
}

// ============================================================================
// INÍCIO, PLACAR LOCAL E ENCERRAMENTO
// ============================================================================
function calcularPatente(pontuacaoFinal, sobreviveuTudo) {
  if (sobreviveuTudo && pontuacaoFinal >= 1200) return "Comandante Supremo da Galáxia 🏆";
  if (pontuacaoFinal >= 800) return "Piloto Interestelar 🚀";
  if (pontuacaoFinal >= 400) return "Explorador Orbital 🛰️";
  return "Cadete Espacial 👨‍🚀";
}

function salvarEExibirPlacarLocal(pontuacaoFinal, segundosTotais) {
  const chaveStorage = "missao_sistema_solar_recordes";
  let recordes = [];

  try {
    const salvo = localStorage.getItem(chaveStorage);
    if (salvo) recordes = JSON.parse(salvo);
  } catch (e) {
    recordes = [];
  }

  recordes.push({
    pontos: pontuacaoFinal,
    tempo: segundosTotais,
    data: new Date().toLocaleDateString("pt-BR")
  });

  // Ordena do maior para o menor ponto (e menor tempo como desempate)
  recordes.sort((a, b) => b.pontos - a.pontos || a.tempo - b.tempo);
  recordes = recordes.slice(0, 5);

  try {
    localStorage.setItem(chaveStorage, JSON.stringify(recordes));
  } catch (e) {
    // Ignora caso o navegador bloqueie armazenamento local
  }

  listaRecordes.innerHTML = "";
  recordes.forEach((item, indice) => {
    const li = document.createElement("li");
    li.textContent = `#${indice + 1} — ${item.pontos} pts (${item.tempo}s) em ${item.data}`;
    listaRecordes.appendChild(li);
  });
}

function iniciarJogo() {
  rodadaAtual = 0;
  vidas = 3;
  pontos = 0;
  pistaAtual = 1;
  estadoAstronauta = "correndo";
  tempoInicioPartida = Date.now();
  jogoAtivo = true;

  jogador.setAttribute("data-pista", "1");
  jogador.setAttribute("data-estado", "correndo");
  emojiJogador.textContent = "🧑‍🚀";
  textoEstadoJogador.textContent = "CORRENDO";

  telaInicio.classList.add("oculto");
  telaFim.classList.add("oculto");
  avisoFeedback.classList.add("oculto");

  prepararRodada();
  cancelAnimationFrame(quadroAnimacao);
  quadroAnimacao = requestAnimationFrame(loopPrincipal);
  enviarAlturaParaPortal();
}

function finalizarJogo() {
  jogoAtivo = false;
  cancelAnimationFrame(quadroAnimacao);

  const tempoTotalMs = Date.now() - tempoInicioPartida;
  const segundos = Math.max(1, Math.round(tempoTotalMs / 1000));
  const sobreviveuTudo = vidas > 0 && rodadaAtual >= DESAFIOS.length;

  tituloFim.textContent = sobreviveuTudo ? "Missão Cumprida!" : "Fim de Jogo!";
  resumoFinal.textContent = `Você fez ${pontos} pontos e sobreviveu por ${segundos} segundos.`;
  patenteJogador.textContent = calcularPatente(pontos, sobreviveuTudo);

  salvarEExibirPlacarLocal(pontos, segundos);
  telaFim.classList.remove("oculto");
  enviarAlturaParaPortal();

  // Pontuação máxima possível somando todas as 10 rodadas
  const pontuacaoMaxima = DESAFIOS.reduce((soma, _, idx) => soma + (100 + idx * 10), 0);

  // Envia resultado final para o portal da escola
  notificarPortal({
    type: "vrgame:finish",
    score: pontos,
    maxScore: pontuacaoMaxima,
    timeMs: tempoTotalMs,
    detail: { jogo: "missao-no-sistema-solar" }
  });
}

document.getElementById("botaoIniciar").addEventListener("click", iniciarJogo);
document.getElementById("botaoReiniciar").addEventListener("click", iniciarJogo);

// Inicialização ao abrir a página
window.addEventListener("DOMContentLoaded", () => {
  notificarPortal({ type: "vrgame:ready" });
  enviarAlturaParaPortal();
});