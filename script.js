const wrap = document.querySelector('.carrossel-wrap');
const trilho = document.querySelector('.Trilho');
const mobile = matchMedia('(max-width: 900px)');

const vel = 0.8;
const jum = 400;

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

    const med = trilho.scrollWidth / 2;
    if (med) pos = ((pos % med) + med) % med;

    trilho.style.transform = `translateX(${-pos}px)`;
    requestAnimationFrame(anim)
}

anim();

wrap.addEventListener('mouseenter', () => pausa = true);
wrap.addEventListener('mouseleave', () => pausa = false);

document.querySelector('.seta-dir').addEventListener('click', () => extra += jum);
document.querySelector('.seta-esq').addEventListener('click', () => extra -= jum);