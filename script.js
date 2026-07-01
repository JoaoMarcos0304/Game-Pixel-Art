const quadroPixels = document.getElementById('quadroPixels');
const bttmBase = document.getElementById('pxBase');
const bttmMedio = document.getElementById('pxMedio');
const bttmGrande = document.getElementById('pxGrande');

const paletaCores = document.getElementById('paletaCores');

// Dar a classe de estilo para o quadro de pixels
function styleQuadro(tamanho, px) {
  // Lógica para aplicar estilos com base no tamanho
  if (tamanho === 10) px.className = 'pixelBase';
  else if (tamanho === 15) px.className = 'pixelMedio';
  else if (tamanho === 30) px.className = 'pixelGrande';
}

// Gerar o quadro de pixels
function createPixels(tamanho) {
  for (let i = 0; i < tamanho * tamanho; i += 1) {
    const pixel = document.createElement('div');
    styleQuadro(tamanho, pixel);
    pixel.addEventListener('click', pintar);
    pixel.classList.add('px');
    quadroPixels.appendChild(pixel)
  }
};

// Função para aumentar o tamanho do quadro
function aumentarQuadro(tamanho) {
  quadroPixels.innerHTML = '';
  createPixels(tamanho); // Cria um novo quadro do tamanho especificado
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

function pintar({ target }) { // função para pintar os pixels do quadro com a cor selecionada na paleta
  const corSelecionada = getComputedStyle(document.querySelector('.selecionada'));
  const cor = corSelecionada.getPropertyValue('background-color');

  target.style.backgroundColor = cor;
};

function limpar() { // função para limpar o quadro de pixels, deixando todos os pixels brancos
  const pixels = document.querySelectorAll('.px');
  for (let i = 0; i < pixels.length; i += 1) {
    pixels[i].style.backgroundColor = 'rgb(255, 255, 255)';
  }
};

function selectColor(event) { // função para selecionar a cor da paleta de cores
  let selectedColor = document.querySelector('.selecionada');
  selectedColor.classList.remove('selecionada');
  event.target.classList.add('selecionada');
};

function mostrarAvisoBorracha() { // aviso do botão de borracha, já que não está implementado ainda, mas já está no HTML.
  const aviso = document.createElement('div');
  aviso.id = 'aviso-desenvolvimento';
  aviso.innerHTML = `
    <strong>🚧 Opa! 🚧</strong>
    <p>Essa funcionalidade está em desenvolvimento.</p>
    <p>Agradeço a compreensão e você pode deixar um feedback na DM do meu <a href="https://www.linkedin.com/in/joaomarcos-cruz/" target="_blank">LinkedIn</a>.</p>
  `;
  document.body.appendChild(aviso);
  setTimeout(() => aviso.remove(), 4000);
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
  document.getElementById('ferrBorracha').addEventListener('click', mostrarAvisoBorracha);
}