/*
 * Decide, pela data de hoje, o que a página mostra:
 *  - período com aulas em andamento: "Neste semestre", quadro de horários,
 *    atendimento e o cartão do agora na capa;
 *  - afastamento em andamento: "Neste período" com o cartão do afastamento;
 *  - recesso: "Próximo semestre" (ou "Próximo período") quando o próximo já
 *    está cadastrado, sem o quadro de horários, e um aviso na capa.
 *
 * Os dados vêm de src/data/periodos.json. Para testar outra data, abra a
 * página com ?data=2027-03-15T10:00 no endereço.
 */
import dados from '../data/periodos.json';

type Bloco = [dia: number, ini: number, fim: number, tipo: string, titulo: string, detalhe: string, local: string, link: string];
type Disc = { sigla: string; nome: string; descricao: string; link: string; cursos: string[]; ementa: string };
type Afast = { motivo: string; local: string; descricao: string; contato: string };
type Periodo = { nome: string; ini: number[]; fim: number[]; af: Afast | null; disc: Disc[]; hor: Bloco[] };

const DIA_NUM: Record<string, number> = { seg: 1, ter: 2, qua: 3, qui: 4, sex: 5 };
const TIPO: Record<string, string> = { aula: 'aula', atendimento: 'atd', extensao: 'ext' };
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const H0 = 7; // primeira hora do quadro
const H1 = 18; // última hora do quadro

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
const horaNum = (t: string) => {
  const [h, m] = String(t).split(':').map(Number);
  return h + (m || 0) / 60;
};
const dataNum = (t: string) => String(t).split('-').map(Number);

function carrega(j: any): Periodo[] {
  return (j.periodos || []).map((q: any) => {
    const a = q.afastamento || {};
    const nome = esc(q.nome);
    return {
      nome,
      ini: dataNum(q.inicio),
      fim: dataNum(q.fim),
      af:
        q.tipo === 'afastamento'
          ? {
              motivo: esc(a.motivo || 'Afastamento'),
              local: esc(a.local),
              descricao: esc(a.descricao).replaceAll('{periodo}', nome),
              contato: esc(a.contato).replaceAll('{periodo}', nome),
            }
          : null,
      disc: (q.disciplinas || []).map((d: any) => ({
        sigla: esc(d.sigla),
        nome: esc(d.nome),
        descricao: esc(d.descricao),
        link: esc(d.link),
        cursos: (d.cursos || []).map(esc),
        ementa: esc(d.ementa),
      })),
      hor: (q.horario || []).map((h: any) => [
        DIA_NUM[h.dia],
        horaNum(h.inicio),
        horaNum(h.fim),
        TIPO[h.tipo] || 'aula',
        esc(h.titulo),
        esc(h.detalhe),
        esc(h.local),
        esc(h.link),
      ]),
    };
  });
}

const PER = carrega(dados);

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const dIni = (p: Periodo) => new Date(p.ini[0], p.ini[1] - 1, p.ini[2]);
const dFim = (p: Periodo) => new Date(p.fim[0], p.fim[1] - 1, p.fim[2], 23, 59, 59);
const hora = (h: number) => {
  const m = Math.round((h % 1) * 60);
  return Math.floor(h) + 'h' + (m ? String(m).padStart(2, '0') : '');
};
const topo = (h: number) => ((h - H0) / (H1 - H0)) * 100;
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const dataBR = (a: number[]) => `${a[2]} de ${MES[a[1] - 1]}`;
const dataLonga = (a: number[]) => `${dataBR(a)} de ${a[0]}`;
const resumo = (p: Periodo, sg: string) =>
  p.hor
    .filter((b) => b[4] === sg)
    .map((b) => `${DIAS[b[0] - 1]}, ${hora(b[1])} às ${hora(b[2])}`)
    .join('<br>');

function cartoes(p: Periodo) {
  if (p.af) {
    const a = p.af;
    $('dc').innerHTML =
      `<article class="af"><span class="sg">${a.motivo}</span>` +
      `<p class="hz">De ${dataLonga(p.ini)} a ${dataLonga(p.fim)}${a.local ? `<br>${a.local}` : ''}</p>` +
      (a.descricao ? `<p>${a.descricao}</p>` : '') +
      (a.contato ? `<p>${a.contato}</p>` : '') +
      `</article>`;
    return;
  }
  $('dc').innerHTML = p.disc
    .map((d) => {
      const cursos = d.cursos.length ? `<ul class="cs">${d.cursos.map((c) => `<li>${c}</li>`).join('')}</ul>` : '';
      const botoes =
        d.link || d.ementa
          ? `<div class="bt">${d.link ? `<a href="${d.link}">Abrir material</a>` : ''}${
              d.ementa ? `<a class="sec2" href="${d.ementa}">Ementa</a>` : ''
            }</div>`
          : '';
      return `<article><span class="sg">${d.sigla}</span><h3>${d.nome}</h3>${cursos}<p class="hz">${resumo(p, d.sigla)}</p><p>${d.descricao}</p>${botoes}</article>`;
    })
    .join('');
}

/* contorno amarelo no grafo de Ensino para as disciplinas do semestre */
function marcaGrafo(siglas: Set<string>, atual: boolean) {
  document.querySelectorAll<SVGGElement>('#dag .n').forEach((g) => g.classList.toggle('cur', siglas.has(g.dataset.k || '')));
  const cab = document.getElementById('gcab');
  if (cab) cab.textContent = siglas.size ? `Contorno amarelo: disciplinas ${atual ? 'deste' : 'do próximo'} semestre` : 'Do primeiro período aos últimos';
}

let linhaVista = false;

function render(agora: Date) {
  const p = PER.find((q) => dIni(q) <= agora && agora <= dFim(q));
  const prx = PER.filter((q) => dIni(q) > agora).sort((a, b) => +dIni(a) - +dIni(b))[0];
  const ps = p || prx;
  const aulas = !!(p && !p.af);

  // data-per: só com aulas em andamento; data-sem: período atual ou próximo já cadastrado
  document.querySelectorAll<HTMLElement>('[data-per]').forEach((e) => (e.hidden = !aulas));
  document.querySelectorAll<HTMLElement>('[data-sem]').forEach((e) => (e.hidden = !ps));

  const titulo = p ? (p.af ? 'Neste período' : 'Neste semestre') : prx && prx.af ? 'Próximo período' : 'Próximo semestre';
  $('stit').textContent = titulo;
  $('nsem').textContent = titulo;

  if (ps) cartoes(ps);
  marcaGrafo(ps && !ps.af ? new Set(ps.disc.map((d) => d.sigla)) : new Set(), !!p);

  const rc = $('rc');
  if (!aulas) {
    rc.hidden = false;
    $('psub').textContent = '';
    if (p && p.af) {
      rc.innerHTML = `<strong>${p.af.motivo}.</strong> Estou afastado de ${dataLonga(p.ini)} a ${dataLonga(p.fim)}. <a href="#semestre">Ver detalhes</a>.`;
    } else if (prx && prx.af) {
      rc.innerHTML = `<strong>Recesso acadêmico.</strong> De ${dataLonga(prx.ini)} a ${dataLonga(prx.fim)} estarei afastado para ${prx.af.motivo.toLowerCase()}. <a href="#semestre">Ver detalhes</a>.`;
    } else if (prx) {
      rc.innerHTML = `<strong>Recesso acadêmico.</strong> As aulas de ${prx.nome} começam em ${dataLonga(prx.ini)}. <a href="#semestre">Ver as disciplinas do próximo semestre</a>.`;
      $('psub').textContent = `Período ${prx.nome}, de ${dataBR(prx.ini)} a ${dataBR(prx.fim)}. O quadro de horários aparece quando as aulas começarem.`;
    } else {
      rc.innerHTML = '<strong>Recesso acadêmico.</strong> O material das disciplinas continua disponível na seção de ensino.';
    }
    return;
  }

  rc.hidden = true;
  $('psub').textContent = `Período ${p!.nome}, de ${dataBR(p!.ini)} a ${dataBR(p!.fim)}.`;
  quadro(p!, agora);
}

function quadro(p: Periodo, agora: Date) {
  const B = p.hor;
  const temAtd = B.some((b) => b[3] === 'atd');
  $('atx').textContent = temAtd ? 'Horários tracejados no quadro, sem precisar marcar.' : 'Neste semestre o atendimento é combinado por e-mail.';
  $('aty').innerHTML = temAtd
    ? 'Fora desses horários, mande um <a href="#contato">e-mail</a>. Para agilizar a resposta:'
    : 'Mande um <a href="#contato">e-mail</a> para combinar um horário. Para agilizar a resposta:';
  document.querySelectorAll<HTMLElement>('.lg [data-t]').forEach((e) => (e.hidden = !B.some((b) => b[3] === e.dataset.t)));
  $('hper').textContent = `Horário de ${p.nome}.`;

  const dia = agora.getDay();
  const hh = agora.getHours() + agora.getMinutes() / 60;
  const util = dia >= 1 && dia <= 5;
  const atual = util ? B.find((b) => b[0] === dia && b[1] <= hh && hh < b[2]) || null : null;
  const prox = B.map((b): [number, Bloco] => {
    let dd = (b[0] - dia + 7) % 7;
    if (dd === 0 && b[1] <= hh) dd = 7;
    return [dd * 24 + b[1], b];
  })
    .sort((a, b) => a[0] - b[0])
    .find(([, b]) => b !== atual)?.[1];
  const marcado = (b: Bloco) => b === atual || (!atual && b === prox);

  // grade (telas largas)
  let html =
    '<div></div>' +
    DIAS.map((d, i) => `<div class="dh${util && dia === i + 1 ? ' hj' : ''}">${d}<small>${util && dia === i + 1 ? 'hoje' : '&nbsp;'}</small></div>`).join('');
  html += '<div class="hs">';
  for (let h = H0 + 1; h < H1; h++) html += `<span style="top:${topo(h)}%">${h}h</span>`;
  html += '</div>';
  for (let d = 1; d <= 5; d++) {
    html += `<div class="col${util && dia === d ? ' hj' : ''}">`;
    B.forEach((b, i) => {
      if (b[0] !== d) return;
      html += `<button type="button" class="bl ${b[3]}${marcado(b) ? ' ag2' : ''}" data-i="${i}" style="top:${topo(b[1])}%;height:${((b[2] - b[1]) / (H1 - H0)) * 100}%"><b>${b[4]}</b><span>${hora(b[1])} às ${hora(b[2])}</span></button>`;
    });
    if (util && dia === d && hh >= H0 && hh <= H1) {
      html += `<div class="ln${linhaVista ? ' vis' : ''}" id="ln" style="top:${topo(hh)}%" aria-hidden="true"></div>`;
    }
    html += '</div>';
  }
  $('gr').innerHTML = html;

  // lista por dia (celular)
  $('dias').innerHTML = DIAS.map((d, i) => {
    const itens = B.map((b, j): [Bloco, number] => [b, j]).filter(([b]) => b[0] === i + 1);
    const hoje = util && dia === i + 1;
    return `<div><h3 class="${hoje ? 'hj' : ''}">${d}${hoje ? ', hoje' : ''}</h3>${itens
      .map(([b, j]) => `<button type="button" class="${b[3]}${marcado(b) ? ' ag2' : ''}" data-i="${j}"><span><b>${b[4]}</b> ${b[5]}</span><span>${hora(b[1])} às ${hora(b[2])}</span></button>`)
      .join('')}</div>`;
  }).join('');

  // cartão do agora na capa
  const nomeDia = (d: number) => (d === dia ? 'hoje' : d === (dia % 7) + 1 ? 'amanhã' : DIAS[d - 1].toLowerCase());
  const ag = $('ag');
  if (atual) {
    ag.innerHTML = `<small>Agora, até ${hora(atual[2])}</small><strong>${atual[3] === 'atd' ? 'Em atendimento' : atual[5]}</strong><span>${cap(atual[6])}. Ver o horário da semana.</span>`;
  } else if (prox) {
    ag.innerHTML = `<small>Próximo compromisso</small><strong>${prox[5]}</strong><span>${cap(nomeDia(prox[0]))}, às ${hora(prox[1])}, ${prox[6]}. Ver o horário da semana.</span>`;
  } else {
    ag.hidden = true;
  }

  // detalhe do horário clicado
  const mostra = (i: number) => {
    const b = B[i];
    if (!b) return;
    document.querySelectorAll<HTMLElement>('#horario [data-i]').forEach((e) => e.classList.toggle('esc', e.dataset.i === String(i)));
    $('dt').innerHTML = `<div><h3>${b[5]}</h3><p>${DIAS[b[0] - 1]}, das ${hora(b[1])} às ${hora(b[2])}. ${cap(b[6])}.</p></div>${b[7] ? `<a href="${b[7]}">Abrir material</a>` : ''}`;
  };
  $('horario').onclick = (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (t) mostra(Number(t.dataset.i));
  };
  const inicial = atual || prox;
  mostra(inicial ? B.indexOf(inicial) : 0);
}

// a linha do agora se desenha quando o quadro aparece na tela
new IntersectionObserver(
  (es, obs) => {
    if (es[0].isIntersecting) {
      linhaVista = true;
      document.getElementById('ln')?.classList.add('vis');
      obs.disconnect();
    }
  },
  { threshold: 0.4 },
).observe($('gr'));

const teste = new URLSearchParams(location.search).get('data');
const quando = teste && !isNaN(Date.parse(teste)) ? new Date(teste) : new Date();
render(quando);

/*
 * Links diretos como oberlan.com#horario: o navegador tenta rolar até a seção
 * antes de o script decidir se ela aparece, então a rolagem é refeita aqui.
 * Se a seção pedida estiver escondida (por exemplo, o horário no recesso),
 * a página vai para "Próximo semestre" ou, sem ele, para o aviso na capa.
 */
const alvo = decodeURIComponent(location.hash.slice(1));
if (alvo) {
  let el = document.getElementById(alvo);
  if (el && el.closest('[hidden]')) {
    const semestre = document.getElementById('semestre');
    el = semestre && !semestre.hidden ? semestre : document.getElementById('sobre');
  }
  if (el) requestAnimationFrame(() => el!.scrollIntoView({ behavior: 'instant' as ScrollBehavior }));
}
