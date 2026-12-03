/* ---------- 1. CONFIGURAÇÕES (mexa só aqui para ajustar) ---------- */

const CONFIG = {
    carrossel: {
        velocidade: 0.8,        // px por frame (maior = mais rápido)
        salto: 400,             // quanto cada clique na seta anda
        larguraMobile: 900      // abaixo disso, quem rola é o dedo
    },
    chuva: {
        imagem: 'imagens/outros/taco.png',
        duracao: 5000,          // tempo criando imagens (ms)
        intervalo: 80,          // uma imagem a cada X ms
        tamanhoMin: 20,         // px
        tamanhoMax: 60,         // px
        quedaMin: 1.5,          // segundos para cair
        quedaMax: 3
    }
};


/* ---------- 2. ELEMENTOS DA PÁGINA ---------- */

const btn = document.getElementById('btn');
const botoes = btn.parentElement;                 // <div class="botoes">, é ele que treme
const secaoContato = document.getElementById('contato');

const wrap = document.querySelector('.carrossel-wrap');
const trilho = document.querySelector('.trilho');

const links = document.querySelectorAll('.menu a');

const form = document.getElementById('form-contato');
const sucesso = document.getElementById('sucesso');


/* ---------- 3. BOTÃO "CONTRATAR" ---------- */

let chovendo = false;

function mostrarContato() {
    secaoContato.hidden = false;                  // tira o hidden
    secaoContato.scrollIntoView();                // rola até a seção
}

function criarGota(chuva) {
    const { imagem, tamanhoMin, tamanhoMax, quedaMin, quedaMax } = CONFIG.chuva;

    const gota = document.createElement('img');
    gota.src = imagem;
    gota.alt = '';
    gota.className = 'gota';
    gota.style.left = Math.random() * 100 + 'vw';
    gota.style.width = (tamanhoMin + Math.random() * (tamanhoMax - tamanhoMin)) + 'px';
    gota.style.animationDuration = (quedaMin + Math.random() * (quedaMax - quedaMin)) + 's';

    chuva.appendChild(gota);
    gota.addEventListener('animationend', () => gota.remove());   // limpa ao chegar embaixo
}

function iniciarChuva() {
    if (chovendo) return;                         // evita chuva empilhada em cliques repetidos
    chovendo = true;

    const chuva = document.createElement('div');
    chuva.className = 'chuva';
    document.body.appendChild(chuva);

    const criador = setInterval(() => criarGota(chuva), CONFIG.chuva.intervalo);

    setTimeout(() => {
        clearInterval(criador);                   // para de criar novas imagens
        chovendo = false;
        setTimeout(() => chuva.remove(), 3500);   // as últimas terminam de cair
    }, CONFIG.chuva.duracao);
}

btn.addEventListener('click', () => {
    botoes.classList.add('clicked');              // para de tremer
    mostrarContato();
    iniciarChuva();
});

botoes.addEventListener('mouseleave', () => botoes.classList.remove('clicked'));


/* ---------- 4. CARROSSEL DE PROJETOS ---------- */

const mobile = matchMedia(`(max-width: ${CONFIG.carrossel.larguraMobile}px)`);

// clona todos os cards e coloca no final (para o loop não ter "pulo")
[...trilho.children].forEach(card => {
    const copia = card.cloneNode(true);
    copia.classList.add('clone');
    copia.setAttribute('aria-hidden', true);
    trilho.appendChild(copia);
});

// mede a distância de um conjunto completo (do 1º card ao 1º clone)
const primeiro = trilho.children[0];
const primeiroClone = trilho.children[trilho.children.length / 2];
let volta = 0;

function medir() {
    volta = primeiroClone.offsetLeft - primeiro.offsetLeft;
}

medir();
addEventListener('resize', medir);
addEventListener('load', medir);

let pos = 0;          // posição atual do trilho
let extra = 0;        // deslocamento pendente vindo das setas
let pausado = false;

function animar() {
    if (mobile.matches) {                         // no celular: sem animação, só rolagem
        trilho.style.transform = '';
        requestAnimationFrame(animar);
        return;
    }

    if (!pausado) pos += CONFIG.carrossel.velocidade;

    const passo = extra * 0.1;                    // consome o deslocamento aos poucos (suave)
    pos += passo;
    extra -= passo;

    if (volta > 0) pos = ((pos % volta) + volta) % volta;   // volta ao início nos dois sentidos

    trilho.style.transform = `translateX(${-pos}px)`;
    requestAnimationFrame(animar);
}

animar();

wrap.addEventListener('mouseenter', () => pausado = true);
wrap.addEventListener('mouseleave', () => pausado = false);

document.querySelector('.seta-dir').addEventListener('click', () => extra += CONFIG.carrossel.salto);
document.querySelector('.seta-esq').addEventListener('click', () => extra -= CONFIG.carrossel.salto);


/* ---------- MENU (destaca a seção atual) ---------- */

const observador = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
        if (e.isIntersecting) {
            links.forEach(l => l.classList.toggle('ativo', l.getAttribute('href') === '#' + e.target.id));
        }
    });
}, { rootMargin: '-45% 0px -50% 0px' });          // vale a seção que cruza o meio da tela

document.querySelectorAll('section[id]').forEach(s => observador.observe(s));


/* ---------- FORMULÁRIO DE CONTATO ---------- */

// cada campo tem uma função que devolve a mensagem de erro ('' = válido)
const regras = {
    nome: v => v.trim().length >= 3 ? '' : 'Digite seu nome (mínimo 3 letras).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Digite um e-mail válido, como nome@exemplo.com.',
    tipo: v => v !== '' ? '' : 'Escolha o tipo de projeto.',
    mensagem: v => v.trim().length >= 10 ? '' : 'Escreva pelo menos 10 caracteres.'
};

function validarCampo(id) {
    const campo = document.getElementById(id);
    const erro = regras[id](campo.value);

    document.getElementById('erro-' + id).textContent = erro;
    campo.classList.toggle('invalido', erro !== '');
    campo.setAttribute('aria-invalid', erro !== '');

    return erro === '';
}

Object.keys(regras).forEach(id => {
    const campo = document.getElementById(id);
    campo.addEventListener('blur', () => validarCampo(id));            // valida ao sair do campo
    campo.addEventListener('input', () => {
        if (campo.classList.contains('invalido')) validarCampo(id);    // o erro some ao corrigir
    });
});

let timerSucesso;

form.addEventListener('submit', e => {
    e.preventDefault();                                                // não recarrega a página

    const resultados = Object.keys(regras).map(validarCampo);          // valida todos de uma vez

    if (resultados.includes(false)) {
        const primeiroErro = Object.keys(regras).find(id => document.getElementById(id).classList.contains('invalido'));
        document.getElementById(primeiroErro).focus();                 // cursor no primeiro erro
        return;
    }

    const nome = document.getElementById('nome').value.trim().split(' ')[0];
    sucesso.textContent = `Obrigado, ${nome}! Sua mensagem foi enviada com sucesso.`;
    sucesso.hidden = false;
    form.reset();

    clearTimeout(timerSucesso);                                        // cancela o timer anterior
    timerSucesso = setTimeout(() => sucesso.hidden = true, 6000);
});