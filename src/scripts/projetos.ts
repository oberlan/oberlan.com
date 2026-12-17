/*
 * Carrossel dos projetos em telas estreitas: setas, contador, barra de
 * progresso e navegação pelo teclado. Em telas largas os cartões ficam em
 * grade e estes controles são escondidos pelo CSS.
 */
const car = document.getElementById('car') as HTMLElement;
const cartoes = [...car.children] as HTMLElement[];
const contador = document.getElementById('pc') as HTMLElement;
const barra = document.getElementById('pg') as HTMLElement;
let atual = 0;

function marca() {
  const x = car.getBoundingClientRect().left + parseFloat(getComputedStyle(car).scrollPaddingLeft || '0');
  let melhor = 0;
  let menor = Infinity;
  cartoes.forEach((c, i) => {
    const d = Math.abs(c.getBoundingClientRect().left - x);
    if (d < menor) {
      menor = d;
      melhor = i;
    }
  });
  if (car.scrollLeft + car.clientWidth >= car.scrollWidth - 4) melhor = cartoes.length - 1;
  atual = melhor;
  cartoes.forEach((c, i) => c.classList.toggle('at', i === atual));
  contador.textContent = `${atual + 1} de ${cartoes.length}`;
  barra.style.width = ((atual + 1) / cartoes.length) * 100 + '%';
}

function vai(i: number) {
  i = Math.max(0, Math.min(cartoes.length - 1, i));
  car.scrollTo({ left: cartoes[i].offsetLeft - cartoes[0].offsetLeft, behavior: 'smooth' });
}

document.getElementById('pa')?.addEventListener('click', () => vai(atual - 1));
document.getElementById('pp')?.addEventListener('click', () => vai(atual + 1));
car.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    vai(atual + 1);
  }
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    vai(atual - 1);
  }
});

let espera: number | undefined;
car.addEventListener('scroll', () => {
  clearTimeout(espera);
  espera = window.setTimeout(marca, 60);
});
marca();
