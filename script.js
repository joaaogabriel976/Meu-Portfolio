/* Elementos da página */

const btn = document.getElementById('btn');
const botoes = btn.parentElement;
const secaoContato = document.getElementById('contato');

const wrap = document.querySelector('.carrossel-wrap');
const trilho = document.querySelector('.trilho');

const links = document.querySelectorAll('.menu a');

const form = document.getElementById('form-contato');
const sucesso = document.getElementById('sucesso');


/* Botão Contratar */

let chovendo = false;

btn.addEventListener('click', () => {
    botoes.classList.add('clicked');

    secaoContato.hidden = false;
    secaoContato.scrollIntoView();

    if (chovendo) return;
    chovendo = true;

    const chuva = document.createElement('div');
    chuva.className = 'chuva';
    document.body.appendChild(chuva);

    const intervalo = setInterval(() => {
        const gota = document.createElement('img');
        gota.src = 'imagens/Outros/Taco.png';
        gota.className = 'gota';
        gota.style.left = Math.random() * 100 + 'vw';
        gota.style.width = (20 + Math.random() * 40) + 'px';
        gota.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
        chuva.appendChild(gota);
        gota.addEventListener('animationend', () => gota.remove());

    }, 80);

    setTimeout(() => {
        clearInterval(intervalo);
        chovendo = false;
        setTimeout(() => chuva.remove(), 3500);
    }, 5000);
});

botoes.addEventListener('mouseleave', () => botoes.classList.remove('clicked'));


/* Carrossel de projetos */

const mobile = matchMedia('(max-width: 900px)');

const vel = 0.8;
const jum = 400;

[...trilho.children].forEach(card => {
    const copia = card.cloneNode(true);
    copia.classList.add('clone');
    copia.setAttribute('aria-hidden', true);
    trilho.appendChild(copia);
});

const total = trilho.children.length;
const prim = trilho.children[0];
const primClone = trilho.children[total / 2];
let volta = 0;

function medir() {
    volta = primClone.offsetLeft - prim.offsetLeft;
}

medir();
addEventListener('resize', medir);
addEventListener('load', medir);

let pos = 0;
let extra = 0;
let pausa = false;

function anim() {
    if (mobile.matches) {
        trilho.style.transform = '';
        requestAnimationFrame(anim);
        return;
    }

    if (!pausa) pos += vel;

    const pass = extra * 0.1;
    pos += pass;
    extra -= pass;

    if (volta > 0) pos = ((pos % volta) + volta) % volta;

    trilho.style.transform = `translateX(${-pos}px)`;
    requestAnimationFrame(anim);
}

anim();

wrap.addEventListener('mouseenter', () => pausa = true);
wrap.addEventListener('mouseleave', () => pausa = false);

document.querySelector('.seta-dir').addEventListener('click', () => extra += jum);
document.querySelector('.seta-esq').addEventListener('click', () => extra -= jum);


/* Menu */

const observador = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
        if (e.isIntersecting) {
            links.forEach(l => l.classList.toggle('ativo', l.getAttribute('href') === '#' + e.target.id));
        }
    });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('section[id]').forEach(s => observador.observe(s));


/* Formulário de contato */

// cada campo tem uma função que devolve a mensagem de erro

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
    campo.addEventListener('blur', () => validarCampo(id));
    campo.addEventListener('input', () => {
        if (campo.classList.contains('invalido')) validarCampo(id);
    });
});

form.addEventListener('submit', e => {
    e.preventDefault();

    const resultados = Object.keys(regras).map(validarCampo);

    if (resultados.includes(false)) {
        const primeiro = Object.keys(regras).find(id => document.getElementById(id).classList.contains('invalido'));
        document.getElementById(primeiro).focus();
        return;
    }

    const nome = document.getElementById('nome').value.trim().split(' ')[0];
    sucesso.textContent = `Obrigado, ${nome}! Sua mensagem foi enviada com sucesso.`;
    sucesso.hidden = false;
    form.reset();

    setTimeout(() => sucesso.hidden = true, 6000);
});