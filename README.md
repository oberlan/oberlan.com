# oberlan.com

Página pessoal de Oberlan C. Romão, professor do Departamento de Computação e Eletrônica da Universidade Federal do Espírito Santo (Ufes), campus de São Mateus.

A página reúne, num só lugar, as informações que alunos e colegas costumam procurar: quem sou e minha formação, as disciplinas que ministro e o material de cada uma, meus horários do semestre, as linhas de pesquisa e os sistemas que desenvolvo para as aulas e para a coordenação do curso.

## Seções

- **Sobre mim:** apresentação, formação acadêmica e um aviso que muda conforme a data (aula em andamento, próximo compromisso, recesso ou afastamento).
- **Neste semestre:** disciplinas do período atual, com cursos, dias e horários, link do material e da ementa. No recesso, vira **Próximo semestre** quando o período seguinte já está cadastrado.
- **Horário da semana:** quadro com aulas, atendimento e extensão, com destaque para o dia e o horário atuais. Só aparece com aulas em andamento.
- **Ensino:** grafo das disciplinas que ministro, ligadas pelos pré-requisitos. Ao escolher uma disciplina, o caminho até ela é destacado e um painel mostra tópicos, linguagem e material.
- **Pesquisa:** linhas de pesquisa e orientações em andamento.
- **Projetos:** cartões dos sistemas que mantenho (plataforma CTF, juiz on-line, executor de código, sites das disciplinas, entre outros), com ilustração e link para cada um.
- **Contato:** e-mail, currículo Lattes e GitHub. O e-mail só é montado na página quando alguém clica no ícone, para dificultar a coleta por robôs de spam.

## Endereços das seções

Cada seção tem um endereço próprio, útil para enviar um link direto:

| Endereço | Seção |
| --- | --- |
| `oberlan.com#sobre` | Sobre mim e formação |
| `oberlan.com#semestre` | Disciplinas deste semestre (ou do próximo) |
| `oberlan.com#horario` | Horário da semana |
| `oberlan.com#atendimento` | Atendimento |
| `oberlan.com#ensino` | Grafo das disciplinas |
| `oberlan.com#pesquisa` | Pesquisa e orientações |
| `oberlan.com#projetos` | Projetos |
| `oberlan.com#contato` | Contato |

Quando a seção pedida não está visível (o horário e o atendimento durante o recesso ou um afastamento), o link leva para **Próximo semestre** ou, se não houver próximo período cadastrado, para o aviso na apresentação.

## Como a página se atualiza

O conteúdo que muda com o tempo fica em arquivos JSON, separados do layout:

- `src/data/periodos.json`: períodos letivos e afastamentos. Cada período tem datas de início e fim e é do tipo `aulas` (com disciplinas e horário) ou `afastamento` (com motivo e descrição, como licença capacitação ou pós-doutorado). A página compara a data de hoje com esses períodos e decide sozinha o que mostrar. Por isso, o semestre seguinte pode ser cadastrado com antecedência.
- `src/data/disciplinas.json`: disciplinas e pré-requisitos do grafo da seção Ensino.
- `src/data/projetos.json`: cartões da seção Projetos.

Textos fixos, como a apresentação, a formação e as linhas de pesquisa, ficam nos próprios componentes (`src/components`).

## Tecnologias

- [Astro](https://astro.build), gerando uma página estática;
- TypeScript, sem frameworks, nas partes interativas (horário, grafo, carrossel e contato);
- CSS próprio, com a paleta definida em quatro variáveis no início de `src/styles/global.css`;
- fontes Red Hat Display, Red Hat Text e Red Hat Mono, do Google Fonts;
- hospedagem na Vercel, com publicação automática a cada commit.

## Estrutura

```
src/
├── data/          dados da página (períodos, disciplinas e projetos)
├── components/    seções da página
│   └── ilustracoes/   ilustração de cada cartão de projeto
├── scripts/       comportamento das partes interativas
├── styles/        estilos compartilhados e paleta de cores
├── layouts/       estrutura HTML comum
└── pages/         página inicial
public/            favicon e imagens
```

## Licença

Código disponível para consulta e reaproveitamento. Os textos e dados pessoais da página pertencem ao autor.
