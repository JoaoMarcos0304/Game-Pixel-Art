const quadroPixels = document.getElementById('quadroPixels');
const bttmBase = document.getElementById('pxBase');
const bttmMedio = document.getElementById('pxMedio');
const bttmGrande = document.getElementById('pxGrande');

const paletaCores = document.getElementById('paletaCores');

const bttmPincel = document.getElementById('ferrPincel');
const bttmBorracha = document.getElementById('ferrBorracha');
const bttmDesfazer = document.getElementById('ferrDesfazer');
const bttmRefazer = document.getElementById('ferrRefazer');

// Cor original do pixel: remover a cor inline faz o pixel voltar ao fundo definido
// no CSS das classes .pixelBase/.pixelMedio/.pixelGrande (o mesmo da inicialização).
const COR_ORIGINAL = '';
const ESCALA_EXPORTACAO = 32; // tamanho, em px, de cada quadradinho no PNG exportado

let tamanhoAtual = 10;
let ferramentaAtual = 'pincel';
let tracoAtual = null; // alterações do movimento em andamento (pixel -> { antes, depois })
let ultimoPixel = null;
const historico = { desfazer: [], refazer: [] };

// Dar a classe de estilo para o quadro de pixels
function styleQuadro(tamanho, px) {
  // Lógica para aplicar estilos com base no tamanho
  if (tamanho === 10) px.className = 'pixelBase';
  else if (tamanho === 15) px.className = 'pixelMedio';
  else if (tamanho === 30) px.className = 'pixelGrande';
}

// Gerar o quadro de pixels
function createPixels(tamanho) {
  tamanhoAtual = tamanho;
  quadroPixels.style.setProperty('--tamanho', tamanho); // quantidade de colunas da grade (CSS)
  for (let i = 0; i < tamanho * tamanho; i += 1) {
    const pixel = document.createElement('div');
    styleQuadro(tamanho, pixel);
    pixel.classList.add('px');
    quadroPixels.appendChild(pixel)
  }
};

// Função para aumentar o tamanho do quadro
function aumentarQuadro(tamanho) {
  finalizarTraco();
  quadroPixels.innerHTML = '';
  createPixels(tamanho); // Cria um novo quadro do tamanho especificado
  limparHistorico(); // o histórico pertencia ao quadro anterior
}

function createPalete() { // função para criar a paleta de cores e aplicando as regras de uso.
  for (let i = 0; i <= 9; i += 1) {
    const corDiv = document.createElement('div');
    if (i === 0) corDiv.id = 'corInicial';
    corDiv.className = 'cor';
    if (i === 0) corDiv.classList.add('selecionada');
    corDiv.addEventListener('click', selectColor);
    paletaCores.appendChild(corDiv)
  }
};

function criarCorAleatoria() { // função para criar cores aleatórias na paleta de cores
    const cores = document.querySelectorAll('.cor');

    for (let id = 0; id < cores.length; id += 1) {
    const a = Math.random() * 255;
    const b = Math.random() * 255;
    const c = Math.random() * 255;
    cores[id].style.backgroundColor = `rgb(${a}, ${b}, ${c})`;
  }
}

// Aplica uma cor ao pixel e registra a alteração (cor antes/depois) para o histórico
function alterarPixel(alteracoes, pixel, novaCor) {
  const antes = pixel.style.backgroundColor;
  pixel.style.backgroundColor = novaCor;
  const depois = pixel.style.backgroundColor;
  if (antes === depois) return;

  const registro = alteracoes.get(pixel);
  if (registro) registro.depois = depois;
  else alteracoes.set(pixel, { antes, depois });
}

function pintar(pixel) { // função para pintar (ou apagar, com a borracha) um pixel do quadro
  let cor = COR_ORIGINAL;
  if (ferramentaAtual === 'pincel') {
    const corSelecionada = getComputedStyle(document.querySelector('.selecionada'));
    cor = corSelecionada.getPropertyValue('background-color');
  }
  alterarPixel(tracoAtual, pixel, cor);
};

function limpar() { // função para limpar o quadro de pixels, voltando todos à cor original
  finalizarTraco();
  const alteracoes = new Map();
  const pixels = document.querySelectorAll('.px');
  for (let i = 0; i < pixels.length; i += 1) {
    alterarPixel(alteracoes, pixels[i], COR_ORIGINAL);
  }
  registrarAcao(alteracoes);
};

function selectColor(event) { // função para selecionar a cor da paleta de cores
  let selectedColor = document.querySelector('.selecionada');
  selectedColor.classList.remove('selecionada');
  event.target.classList.add('selecionada');
  selecionarFerramenta('pincel'); // escolher uma cor volta automaticamente para o pincel
};

// ---------- Ferramentas (Pincel / Borracha) ----------

function selecionarFerramenta(ferramenta) {
  ferramentaAtual = ferramenta;
  [[bttmPincel, 'pincel'], [bttmBorracha, 'borracha']].forEach(([botao, nome]) => {
    botao.classList.toggle('ativa', nome === ferramenta);
    botao.setAttribute('aria-pressed', String(nome === ferramenta));
  });
  quadroPixels.classList.toggle('modoBorracha', ferramenta === 'borracha');
}

// ---------- Desenho com clique e arraste (mouse e toque) ----------

function pixelNoPonto(x, y) {
  const elemento = document.elementFromPoint(x, y);
  return elemento && elemento.parentElement === quadroPixels ? elemento : null;
}

function indicePixel(pixel) {
  return Array.prototype.indexOf.call(quadroPixels.children, pixel);
}

// Pinta todos os pixels entre o último e o atual, para não pular quadradinhos em movimentos rápidos
function pintarLinha(origem, destino) {
  const i0 = indicePixel(origem);
  const i1 = indicePixel(destino);
  let x0 = i0 % tamanhoAtual;
  let y0 = Math.floor(i0 / tamanhoAtual);
  const x1 = i1 % tamanhoAtual;
  const y1 = Math.floor(i1 / tamanhoAtual);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let erro = dx + dy;

  while (true) {
    pintar(quadroPixels.children[y0 * tamanhoAtual + x0]);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * erro;
    if (e2 >= dy) { erro += dy; x0 += sx; }
    if (e2 <= dx) { erro += dx; y0 += sy; }
  }
}

function iniciarTraco(event) {
  if (event.button !== 0) return;
  const pixel = pixelNoPonto(event.clientX, event.clientY);
  if (!pixel) return;
  event.preventDefault();
  tracoAtual = new Map();
  ultimoPixel = pixel;
  pintar(pixel);
}

function continuarTraco(event) {
  if (!tracoAtual) return;
  const pixel = pixelNoPonto(event.clientX, event.clientY);
  if (!pixel || pixel === ultimoPixel) return;
  pintarLinha(ultimoPixel, pixel);
  ultimoPixel = pixel;
}

function finalizarTraco() {
  if (!tracoAtual) return;
  const alteracoes = tracoAtual;
  tracoAtual = null;
  ultimoPixel = null;
  registrarAcao(alteracoes); // o movimento inteiro vira uma única ação no histórico
}

// ---------- Histórico (Desfazer / Refazer) ----------

function registrarAcao(alteracoes) {
  if (alteracoes.size === 0) return;
  historico.desfazer.push(alteracoes);
  historico.refazer = [];
  atualizarBotoesHistorico();
}

function aplicarHistorico(origem, destino, campo) {
  finalizarTraco();
  const acao = origem.pop();
  if (!acao) return;
  acao.forEach((registro, pixel) => { pixel.style.backgroundColor = registro[campo]; });
  destino.push(acao);
  atualizarBotoesHistorico();
}

function desfazer() {
  aplicarHistorico(historico.desfazer, historico.refazer, 'antes');
}

function refazer() {
  aplicarHistorico(historico.refazer, historico.desfazer, 'depois');
}

function limparHistorico() {
  historico.desfazer = [];
  historico.refazer = [];
  atualizarBotoesHistorico();
}

function atualizarBotoesHistorico() {
  bttmDesfazer.disabled = historico.desfazer.length === 0;
  bttmRefazer.disabled = historico.refazer.length === 0;
}

function atalhosTeclado(event) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
  const tecla = event.key.toLowerCase();
  if (tecla === 'z' && !event.shiftKey) {
    event.preventDefault();
    desfazer();
  } else if (tecla === 'y') {
    event.preventDefault();
    refazer();
  }
}

// ---------- Exportação PNG ----------

function exportarPNG() {
  const pixels = quadroPixels.querySelectorAll('.px');
  const canvas = document.createElement('canvas');
  canvas.width = tamanhoAtual * ESCALA_EXPORTACAO;
  canvas.height = tamanhoAtual * ESCALA_EXPORTACAO;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  pixels.forEach((pixel, i) => {
    ctx.fillStyle = getComputedStyle(pixel).backgroundColor;
    ctx.fillRect(
      (i % tamanhoAtual) * ESCALA_EXPORTACAO,
      Math.floor(i / tamanhoAtual) * ESCALA_EXPORTACAO,
      ESCALA_EXPORTACAO,
      ESCALA_EXPORTACAO,
    );
  });

  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pixel-art-${tamanhoAtual}x${tamanhoAtual}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

createPixels(10); // chamando a função para criar um quadro de 10x10 pixels
createPalete(); // chamando a função para criar a paleta de cores
criarCorAleatoria(); // chamando a função para criar cores aleatórias

window.onload = () => {
    bttmBase.addEventListener('click', () => aumentarQuadro(10));
    bttmMedio.addEventListener('click', () => aumentarQuadro(15));
    bttmGrande.addEventListener('click', () => aumentarQuadro(30));
    document.getElementById('ferrNovas').addEventListener('click', criarCorAleatoria);
    document.getElementById('ferrLimpar').addEventListener('click', limpar);
    document.getElementById('ferrExportar').addEventListener('click', exportarPNG);
    bttmPincel.addEventListener('click', () => selecionarFerramenta('pincel'));
    bttmBorracha.addEventListener('click', () => selecionarFerramenta('borracha'));
    bttmDesfazer.addEventListener('click', desfazer);
    bttmRefazer.addEventListener('click', refazer);

    quadroPixels.addEventListener('pointerdown', iniciarTraco);
    window.addEventListener('pointermove', continuarTraco);
    window.addEventListener('pointerup', finalizarTraco);
    window.addEventListener('pointercancel', finalizarTraco);
    window.addEventListener('blur', finalizarTraco);
    document.addEventListener('keydown', atalhosTeclado);
}
