# Portal do Aluno

Portal de cursos (LMS) com Boletim de notas e **Pedido de Recorreção de Provas** on-line.
Site estático em HTML, CSS e JavaScript puros: sem backend, sem dependências e sem etapa de build.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página: barra superior, área de conteúdo, barra de navegação inferior e modal. |
| `styles.css` | Estilos (mobile-first; em telas largas o app fica numa coluna central de 480 px). |
| `data.js` | Todos os dados: aluno, cursos, avaliações, pesos, notas, conteúdos, avisos e eventos. |
| `app.js` | Roteamento por hash, telas, cálculo das médias e fluxo de recorreção. |

## Como rodar localmente

Opção 1: abra o arquivo `index.html` direto no navegador (duplo clique).

Opção 2 (recomendada): sirva a pasta com um servidor local e abra o endereço indicado.

```bash
# Python 3
python3 -m http.server 8000
# ou Node.js
npx http-server -p 8000
```

Depois acesse `http://localhost:8000`.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub e envie os arquivos para a raiz da branch `main`.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Source: Deploy from a branch**, branch `main`, pasta `/ (root)`, e clique em **Save**.
4. Em um ou dois minutos o site fica disponível em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Rotas

| Rota | Tela |
|---|---|
| `#/courses` | Courses (tela inicial) |
| `#/stream` | Atividades recentes |
| `#/grades` | Boletim de notas consolidado |
| `#/calendar` | Calendário de provas e prazo de recorreção |
| `#/more` | Perfil, notificações, configurações, ajuda, recorreção e sair |
| `#/recorrecao` | Pedido de Recorreção de Provas |
| `#/course/CALCULO2/conteudo` | Página do curso (abas: `conteudo`, `calendario`, `avisos`, `discussoes`, `boletim`, `recorrecao`, `mensagens`, `grupos`, `conquistas`) |

IDs dos cursos: `FUNDMACRO`, `ESTATIST`, `CALCULO2`, `CONTABFIN`, `SOCIOPOL`.

## Cálculo das médias

A média final de cada disciplina é calculada em `app.js` como a soma de nota × peso das avaliações daquela disciplina (pesos definidos em `data.js`). A conta é feita com inteiros (nota em décimos × peso em %) para não haver erro de arredondamento, e o resultado é exibido com duas casas decimais.

| Disciplina | Média final |
|---|---|
| Fundamentos de Macroeconomia | 6,48 |
| Contabilidade Financeira | 5,03 |
| Cálculo II | 5,50 |
| Estatística I | 5,15 |
| Sociologia e Política | 5,90 |
| **Média do semestre** (média simples) | **5,61** |

Critério de aprovação: média final ≥ 5,00 e frequência ≥ 75%.

## Pedido de Recorreção de Provas

- Disponível na aba **Recorreção** de cada curso (com a matéria já selecionada) e em **More → Pedido de Recorreção de Provas**.
- Etapas: 1. Matéria e avaliação → 2. Justificativa → 3. Confirmação → protocolo (`REC-202662-0001`, `REC-202662-0002`...).
- Os pedidos ficam salvos no `localStorage` do navegador e aparecem em **Meus pedidos**, onde é possível ver detalhes e cancelar pedidos em análise.
- Não é possível abrir dois pedidos em análise para a mesma avaliação. Prazo: até 18/12/2026.
- O cartão do serviço aparece no topo de todas as telas, exceto no Boletim de notas e em Grades.

Para apagar os pedidos salvos, limpe os dados do site no navegador (ou rode `localStorage.clear()` no console).
