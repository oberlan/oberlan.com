/*
 * Interação do grafo de Ensino: ao escolher uma disciplina, destaca os
 * pré-requisitos até ela e mostra o painel com tópicos, linguagem e material.
 */
import dados from '../data/disciplinas.json';

type Disciplina = (typeof dados.disciplinas)[number] & { externa?: boolean; linguagem?: string; situacao?: string; link?: string };

const D: Record<string, Disciplina> = Object.fromEntries(dados.disciplinas.map((d) => [d.sigla, d as Disciplina]));
const E = dados.arestas as [string, string][];

const secao = document.getElementById('ensino') as HTMLElement;
const svg = document.getElementById('dag') as unknown as SVGSVGElement;
const lst = secao.querySelector('.lst') as HTMLElement;
const pn = document.getElementById('pn') as HTMLElement;

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const pais = (k: string) => E.filter((e) => e[1] === k).map((e) => e[0]);

function ancestrais(k: string, s = new Set<string>()) {
  for (const p of pais(k)) {
    s.add(p);
    ancestrais(p, s);
  }
  return s;
}

function caminho(k: string) {
  const c = [k];
  let p = pais(k);
  while (p.length) {
    c.unshift(p[0]);
    p = pais(p[0]);
  }
  return c;
}

function seleciona(k: string) {
  const d = D[k];
  if (!d) return;
  const a = ancestrais(k);
  const noCaminho = (s: string) => a.has(s) || s === k;

  svg.querySelectorAll<SVGGElement>('.n').forEach((g) => {
    g.classList.toggle('on', noCaminho(g.dataset.k || ''));
    g.classList.toggle('sel', g.dataset.k === k);
  });
  svg.querySelectorAll<SVGPathElement>('.e').forEach((e) => e.classList.toggle('on', noCaminho(e.dataset.a || '') && noCaminho(e.dataset.b || '')));
  lst.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    b.classList.toggle('on', a.has(b.dataset.k || ''));
    b.classList.toggle('sel', b.dataset.k === k);
  });

  const c = caminho(k);
  const pre =
    c.length > 1
      ? `<p class="cam">Pré-requisitos, na ordem: ${c.slice(0, -1).map(esc).join(', ')}.</p>`
      : '<p class="cam">Primeira disciplina do curso, sem pré-requisitos.</p>';
  const texto = `<span class="sg">${esc(k)}</span><div><h3>${esc(d.nome)}</h3><p>${esc(d.topicos)}</p>${pre}</div>`;

  if (d.externa) {
    pn.innerHTML = texto + '<span></span><span></span>';
    return;
  }
  pn.innerHTML =
    texto +
    `<dl><dt>Linguagem</dt><dd>${esc(d.linguagem)}</dd><dt>Situação</dt><dd>${esc(d.situacao)}</dd></dl>` +
    (d.link ? `<a class="go" href="${esc(d.link)}">Abrir material</a>` : '<span class="em">Material ainda não publicado.</span>');
}

svg.addEventListener('click', (e) => {
  const g = (e.target as Element).closest<SVGGElement>('.n');
  if (g) seleciona(g.dataset.k || '');
});
svg.addEventListener('keydown', (e) => {
  const g = (e.target as Element).closest<SVGGElement>('.n');
  if (g && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    seleciona(g.dataset.k || '');
  }
});
lst.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button');
  if (b) seleciona(b.dataset.k || '');
});

seleciona(dados.inicial);

// o grafo se desenha, nível a nível, quando a seção aparece na tela
new IntersectionObserver(
  (es, obs) => {
    if (es[0].isIntersecting) {
      secao.classList.add('vis');
      obs.disconnect();
    }
  },
  { threshold: 0.25 },
).observe(secao);
