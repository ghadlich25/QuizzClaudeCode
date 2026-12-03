# PRD — Quiz Claude Code (Verdadeiro ou Falso)

> Documento de requisitos de produto. Será consumido pelo Claude Code para construir o projeto do zero.
> Leia o documento inteiro antes de começar. Em caso de dúvida, siga a seção "Decisões já tomadas" e não reabra essas escolhas.

---

## 1. Visão geral

### 1.1 Problema
A empresa está adotando o Claude Code, mas o nível de conhecimento dos colaboradores é muito desigual: parte das pessoas de negócio não sabe o que a ferramenta faz, e parte dos devs usa só o básico (sem CLAUDE.md, hooks, MCP, subagentes). Treinamentos longos têm baixa adesão.

### 1.2 Solução
Um quiz web curto (≈5 minutos), de perguntas **Verdadeiro ou Falso**, em **português (BR)**, que ensina enquanto avalia. Cada rodada tem 10 perguntas com dificuldade **progressiva** (do básico/negócio ao avançado), feedback imediato com explicação e link para a documentação oficial.

### 1.3 Objetivo principal
**Aprendizado.** O quiz existe para ensinar conceitos de Claude Code de forma leve. Avaliação e gamificação são meios de engajar, não o fim.

### 1.4 Público-alvo
Colaboradores internos (negócio e tecnologia) em programa de adoção/capacitação de IA.

| Persona | Perfil | O que precisa |
|---|---|---|
| **Ana, gestora de produto** | Não programa. Ouviu falar de Claude Code. | Entender o que é, para que serve, limites e riscos. |
| **Bruno, dev pleno** | Usa Claude Code no dia a dia de forma básica. | Descobrir comandos, CLAUDE.md, plan mode, permissões. |
| **Carla, dev sênior / tech lead** | Usuária avançada. | Validar conhecimento em MCP, hooks, subagentes, skills, segurança. |

### 1.5 Métricas de sucesso
Como o app não tem backend, as métricas são coletadas de forma indireta:
- Nº de resultados compartilhados no Slack (canal do programa de IA).
- Pesquisa rápida pós-quiz feita pelo time do programa (fora do app): "aprendi algo novo?" ≥ 80% sim.
- Meta de uso: 50% dos colaboradores do programa jogarem ao menos 1 rodada no primeiro mês.

### 1.6 Fora de escopo (v1)
- Login/SSO, backend, banco de dados, ranking global entre máquinas.
- Painel admin para editar perguntas (conteúdo é mantido via JSON + PR).
- Certificado/badge oficial.
- Outros idiomas além de PT-BR.
- Analytics/tracking de terceiros.

---

## 2. Decisões já tomadas (não reabrir)

| Tema | Decisão |
|---|---|
| Formato | Verdadeiro ou Falso |
| Idioma | UI e conteúdo em PT-BR; código, nomes de variáveis, commits e README técnico em inglês |
| Identidade | Apenas apelido digitado pelo usuário (sem login) |
| Dificuldade | Progressiva dentro de uma mesma rodada |
| Temas | Conceitos e negócio · Uso no dia a dia · Extensibilidade · Segurança e boas práticas |
| Volume | 10 perguntas por rodada · banco com 60 perguntas (20 por nível) |
| Feedback | Imediato após cada resposta, com explicação e link para a doc |
| Gamificação | Timer de 30s por pergunta (esgotou = errada) · ranking local · resultado compartilhável |
| Conteúdo | `questions.json` versionado no repositório |
| Stack | React + Vite + TypeScript + Tailwind CSS · Vitest + Testing Library |
| Hospedagem | Site estático — GitHub Pages (principal) ou Vercel |
| Visual | Inspirado em terminal: fonte mono, tons escuros, acento laranja/terracota, com tema claro/escuro |

---

## 3. Requisitos funcionais

### 3.1 Fluxo do usuário

```
[Tela inicial] → [Pergunta 1..10 + feedback] → [Resultado] → [Revisão] / [Ranking] / [Jogar de novo]
```

#### RF-01 — Tela inicial
- Título do quiz, subtítulo curto ("10 perguntas, ~5 minutos, do básico ao avançado").
- Campo **apelido** (obrigatório, 2–20 caracteres, trim). Pré-preenchido com o último apelido usado (localStorage).
- Breve explicação das regras: Verdadeiro/Falso, 30s por pergunta, dificuldade aumenta.
- Botão **"Começar"** (desabilitado sem apelido válido; Enter também inicia).
- Link para **"Ranking"**.

#### RF-02 — Montagem da rodada
- Sortear 10 perguntas do banco, **sem repetição**:
  - 4 do nível `beginner` (Iniciante)
  - 3 do nível `intermediate` (Intermediário)
  - 3 do nível `advanced` (Avançado)
- Ordem: todas as de Iniciante, depois Intermediário, depois Avançado (progressivo). Dentro de cada nível, ordem aleatória.
- Tentar diversificar temas: ao sortear dentro de um nível, preferir não repetir o mesmo `topic` enquanto houver alternativas.
- A composição (4/3/3) deve ser configurável em uma constante (`ROUND_COMPOSITION`).

#### RF-03 — Tela de pergunta
- Indicador de progresso: "Pergunta 3 de 10" + barra de progresso.
- Badge do nível atual (Iniciante / Intermediário / Avançado) e do tema.
- Enunciado da afirmação.
- Dois botões grandes: **Verdadeiro** e **Falso**.
- Atalhos de teclado: `V` ou `←` = Verdadeiro, `F` ou `→` = Falso.
- **Timer de 30s** visível (contador + barra regressiva). Últimos 10s com destaque visual (cor de alerta). O timer não deve depender apenas de cor (mostrar número).

#### RF-04 — Timer
- Começa quando a pergunta é exibida.
- Ao responder, o timer **para**.
- Ao chegar a 0: a pergunta é registrada como **errada** com status `timeout`, e o feedback é exibido normalmente (mensagem "Tempo esgotado!").
- Durante a tela de feedback/explicação, **não há timer** (o usuário lê no seu ritmo).
- Se a aba ficar oculta (`visibilitychange`), o timer continua contando (comportamento simples e justo); usar timestamps (`Date.now()`/`performance.now()`) em vez de somar ticks, para não haver drift.

#### RF-05 — Feedback imediato
Após responder (ou timeout):
- Indicação clara de **Acertou / Errou / Tempo esgotado** (ícone + texto + cor).
- Mostrar a resposta correta ("A afirmação é **Verdadeira**").
- **Explicação** (2–4 frases) da pergunta.
- Link **"Saiba mais na documentação"** (abre em nova aba, `rel="noopener noreferrer"`).
- Botão **"Próxima"** (ou **"Ver resultado"** na última). Enter aciona o botão. Foco do teclado vai para o botão ao exibir o feedback.
- Os botões V/F ficam desabilitados após a resposta (sem trocar de resposta).

#### RF-06 — Tela de resultado
- Placar: "Você acertou **7 de 10**".
- Tempo total da rodada (soma do tempo de resposta).
- **Nível atingido** (classificação):
  - 0–4 acertos → **Explorador(a)** — "Começando a jornada"
  - 5–7 acertos → **Praticante** — "Já usa bem o dia a dia"
  - 8–9 acertos → **Especialista** — "Domina recursos avançados"
  - 10 acertos → **Mestre do Claude Code**
- Desempenho por nível: "Iniciante 4/4 · Intermediário 2/3 · Avançado 1/3".
- Desempenho por tema (lista simples), sugerindo o tema com mais erros como "próximo assunto para estudar", com link para a doc desse tema.
- Botões: **Revisar respostas**, **Compartilhar resultado**, **Ver ranking**, **Jogar de novo**.
- O resultado é salvo no ranking local automaticamente.

#### RF-07 — Revisão
- Lista das 10 perguntas da rodada com: enunciado, resposta do usuário, resposta correta, status (acerto/erro/timeout), explicação e link.
- Filtro simples: "Todas" / "Só erros".

#### RF-08 — Ranking local
- Armazenado em `localStorage` (chave versionada, ex.: `cc-quiz:leaderboard:v1`).
- Top 10, ordenado por: acertos (desc) → tempo total (asc) → data (asc).
- Cada entrada: apelido, acertos, tempo total, nível atingido, data.
- Destacar a entrada da rodada atual, se estiver no top 10.
- Botão **"Limpar ranking"** com confirmação.
- Texto explicando que o ranking é deste navegador apenas.
- Todo acesso a `localStorage` envolto em `try/catch`; se indisponível, o app funciona normalmente sem ranking (mostrar aviso discreto).

#### RF-09 — Resultado compartilhável
- Botão **"Copiar resultado"** copia para a área de transferência um texto pronto para Slack, por exemplo:

```
🧠 Quiz Claude Code — 8/10 (Especialista)
Iniciante 4/4 · Intermediário 3/3 · Avançado 1/3
⏱ 2m14s
Jogue também: <URL do app>
```

- Usar `navigator.clipboard.writeText` com fallback (textarea + `document.execCommand('copy')`); exibir toast "Copiado!".
- Se `navigator.share` estiver disponível (mobile), oferecer também o compartilhamento nativo.
- A URL do app vem de `import.meta.env.VITE_APP_URL` com fallback para `window.location.origin + base`.
- *Nice to have (v1.1):* gerar imagem PNG do card de resultado.

#### RF-10 — Tema claro/escuro
- Padrão segue `prefers-color-scheme`; botão de alternância no header; preferência salva em localStorage.

### 3.2 Regras de negócio
- RN-01: Uma pergunta respondida não pode ser alterada.
- RN-02: Timeout conta como erro.
- RN-03: Todas as perguntas valem 1 ponto (sem peso por nível na v1).
- RN-04: Recarregar a página no meio da rodada reinicia o quiz (sem persistir rodada em andamento na v1).
- RN-05: O apelido não é validado contra duplicidade (é só rótulo local). Sanitizar na renderização (React já escapa; não usar `dangerouslySetInnerHTML`).

---

## 4. Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF-01 | **Responsivo**: funcionar de 360px (mobile) a desktop; sem scroll horizontal; botões V/F com área de toque ≥ 44px. |
| RNF-02 | **Acessibilidade WCAG 2.1 AA**: contraste adequado nos dois temas, navegação completa por teclado, foco visível, `aria-live="polite"` para o feedback e `aria-live` com moderação para o timer (anunciar apenas aos 10s e 0s), labels nos controles, `prefers-reduced-motion` respeitado. |
| RNF-03 | **Performance**: bundle inicial < 200 KB gzip; Lighthouse ≥ 90 em Performance, Acessibilidade e Boas Práticas. |
| RNF-04 | **Sem backend e sem chamadas externas em runtime** (exceto fontes, se usadas, e os links de documentação clicados pelo usuário). Sem analytics. |
| RNF-05 | **Privacidade**: nenhum dado sai do navegador. Apelido e ranking ficam só no localStorage. |
| RNF-06 | **Manutenibilidade**: conteúdo separado do código; schema do JSON validado em teste; adicionar uma pergunta não exige mudar código. |
| RNF-07 | **Padrões de linguagem**: código, identificadores e commits em inglês; toda copy de UI em PT-BR, centralizada em um arquivo de strings (`src/i18n/pt-BR.ts`). |

---

## 5. Arquitetura técnica

### 5.1 Stack
- **React 18** + **TypeScript** (strict) + **Vite**
- **Tailwind CSS** para estilo (tokens de cor via CSS variables para o tema claro/escuro)
- **Zod** para validar o schema do `questions.json`
- **Vitest** + **@testing-library/react** + **@testing-library/user-event** para testes
- **ESLint** + **Prettier**
- Sem biblioteca de roteamento: estado de tela controlado por um reducer (`'home' | 'question' | 'result' | 'review' | 'leaderboard'`). Se preferir rotas, usar hash routing (compatível com GitHub Pages).
- Gerenciador de pacotes: **npm**.

### 5.2 Estrutura de pastas sugerida

```
.
├── public/
│   └── favicon.svg
├── src/
│   ├── data/
│   │   └── questions.json          # banco de perguntas (seção 7)
│   ├── domain/
│   │   ├── types.ts                # Question, Answer, RoundResult...
│   │   ├── schema.ts               # schema Zod das perguntas
│   │   ├── buildRound.ts           # sorteio 4/3/3 com diversidade de temas
│   │   ├── scoring.ts              # placar, nível atingido, desempenho por nível/tema
│   │   └── shareText.ts            # texto para compartilhar
│   ├── state/
│   │   └── quizReducer.ts          # máquina de estados do quiz
│   ├── hooks/
│   │   ├── useCountdown.ts         # timer baseado em timestamp
│   │   ├── useLocalStorage.ts      # acesso seguro (try/catch)
│   │   └── useKeyboardShortcuts.ts
│   ├── storage/
│   │   └── leaderboard.ts          # ler/gravar/ordenar top 10
│   ├── components/
│   │   ├── HomeScreen.tsx
│   │   ├── QuestionScreen.tsx
│   │   ├── FeedbackPanel.tsx
│   │   ├── TimerBar.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── ReviewScreen.tsx
│   │   ├── LeaderboardScreen.tsx
│   │   ├── ThemeToggle.tsx
│   │   └── Toast.tsx
│   ├── i18n/
│   │   └── pt-BR.ts                # todas as strings de UI
│   ├── styles/
│   │   └── index.css
│   ├── App.tsx
│   └── main.tsx
├── tests/                          # ou testes ao lado dos arquivos (*.test.ts)
├── .github/workflows/deploy.yml    # build + deploy GitHub Pages
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── CLAUDE.md                       # instruções do projeto para o Claude Code
└── README.md
```

### 5.3 Modelo de dados

```ts
type Level = 'beginner' | 'intermediate' | 'advanced';

type Topic =
  | 'concepts'      // Conceitos e negócio
  | 'daily-use'     // Uso no dia a dia
  | 'extensibility' // Extensibilidade (MCP, hooks, subagentes, skills, plugins, SDK)
  | 'security';     // Segurança e boas práticas

interface Question {
  id: string;            // ex.: "B01", "I07", "A15" — único
  level: Level;
  topic: Topic;
  statement: string;     // afirmação em PT-BR
  answer: boolean;       // true = Verdadeiro
  explanation: string;   // 2–4 frases em PT-BR
  docUrl: string;        // link para a documentação oficial
}

type AnswerStatus = 'correct' | 'wrong' | 'timeout';

interface AnsweredQuestion {
  questionId: string;
  userAnswer: boolean | null; // null em timeout
  status: AnswerStatus;
  timeMs: number;             // tempo até responder (30000 em timeout)
}

interface LeaderboardEntry {
  nickname: string;
  score: number;        // 0–10
  totalTimeMs: number;
  rank: 'explorer' | 'practitioner' | 'specialist' | 'master';
  playedAt: string;     // ISO 8601
}
```

`questions.json` tem o formato:

```json
{
  "version": 1,
  "updatedAt": "2026-12-03",
  "questions": [ { "id": "B01", "level": "beginner", "topic": "concepts", "statement": "...", "answer": true, "explanation": "...", "docUrl": "https://..." } ]
}
```

### 5.4 Máquina de estados (reducer)

| Estado | Evento | Próximo estado |
|---|---|---|
| `home` | `START(nickname)` | `question` (índice 0, rodada sorteada) |
| `question` (aguardando) | `ANSWER(bool)` / `TIMEOUT` | `question` (com feedback visível) |
| `question` (feedback) | `NEXT` | `question` (índice+1) ou `result` |
| `result` | `REVIEW` / `LEADERBOARD` / `RESTART` | `review` / `leaderboard` / `home` |
| `review`, `leaderboard` | `BACK` | tela anterior |

O reducer deve ser puro e testável; a aleatoriedade entra por uma função `random` injetável (para testes determinísticos).

### 5.5 Configuração de deploy
- `vite.config.ts` com `base` configurável via env (`VITE_BASE`, padrão `/`), para GitHub Pages em subpath (`/<repo>/`).
- Workflow `.github/workflows/deploy.yml`: em push na `main` → `npm ci` → `npm run lint` → `npm test -- --run` → `npm run build` → deploy com `actions/deploy-pages`.
- Também deve funcionar na Vercel sem configuração extra (framework Vite, output `dist`).

### 5.6 Scripts npm
`dev`, `build`, `preview`, `test`, `test:watch`, `lint`, `format`, `validate:questions` (roda a validação do schema e as regras de conteúdo da seção 7.1).

---

## 6. Design e UX

### 6.1 Direção visual: "inspirado em terminal"
- Fonte de títulos/enunciados: mono (ex.: JetBrains Mono ou IBM Plex Mono via Google Fonts; fallback `ui-monospace`). Texto corrido de explicação pode usar sans-serif para legibilidade.
- Paleta (tokens em CSS variables, valores de referência):
  - Escuro: fundo `#1a1714`, superfície `#24201c`, texto `#ede6dd`, texto secundário `#a89f94`, acento `#d97757` (terracota), sucesso `#6fbf73`, erro `#e5675b`, alerta `#e8b34b`.
  - Claro: fundo `#faf8f5`, superfície `#ffffff`, texto `#1f1b17`, secundário `#6b6158`, acento `#c15f3c`, sucesso `#2e7d32`, erro `#c62828`, alerta `#a86b00`.
  - Validar contraste AA para todos os pares texto/fundo.
- Detalhes de "terminal": prompt `>` antes do enunciado, cursor piscando no título (desligado com `prefers-reduced-motion`), cards com borda fina, cantos levemente arredondados.
- **Não usar logos, marcas registradas ou identidade visual oficial da Anthropic.** O nome "Claude Code" aparece só como texto descritivo do tema do quiz.

### 6.2 Microcopy (PT-BR, tom leve e direto)
- Acerto: "Isso aí! ✅" · Erro: "Não foi dessa vez ❌" · Timeout: "Tempo esgotado ⏱"
- Botões: "Verdadeiro", "Falso", "Próxima", "Ver resultado", "Revisar respostas", "Copiar resultado", "Jogar de novo", "Ver ranking".
- Empty state do ranking: "Ninguém jogou neste navegador ainda. Que tal ser o primeiro?"

### 6.3 Comportamentos de UX
- Transições curtas (≤ 200ms) entre perguntas; desligadas com `prefers-reduced-motion`.
- Ao exibir o feedback, o painel aparece abaixo da pergunta (sem trocar de tela) e recebe foco/anúncio.
- Em mobile, botões V/F ocupam a largura total, lado a lado.

---

## 7. Banco de perguntas (v1 — 60 perguntas)

### 7.1 Regras de conteúdo
- Afirmações curtas (≤ 200 caracteres), sem dupla negação, sem "pegadinhas" de redação — o desafio deve estar no conhecimento.
- Cada afirmação deve ser inequivocamente verdadeira ou falsa segundo a documentação oficial.
- Explicação: 2–4 frases, ensina o conceito correto (inclusive nas verdadeiras).
- Proporção de falsas por nível: entre 30% e 60%.
- O banco como um todo cobre os 4 temas, e cada nível cobre pelo menos 3 deles (Iniciante concentra "Conceitos e negócio"; Avançado concentra "Extensibilidade" e "Segurança").
- **Verificação obrigatória na construção:** o Claude deve conferir cada afirmação e cada `docUrl` contra a documentação oficial atual do Claude Code (https://docs.claude.com/en/docs/claude-code/overview — pode redirecionar para o domínio atual da doc). Se algo mudou (nome de comando, comportamento, URL), corrigir a pergunta/link e registrar a mudança no PR. Atualizar `updatedAt` no JSON.

URL base usada abaixo: `https://docs.claude.com/en/docs/claude-code/` (abreviada como `DOC/`).

### 7.2 Nível Iniciante (`beginner`) — 20 perguntas

| ID | Tema | Afirmação | Resp. | Explicação | Doc |
|---|---|---|---|---|---|
| B01 | concepts | O Claude Code é uma ferramenta de programação agêntica da Anthropic que consegue ler arquivos, editar código e executar comandos. | V | O Claude Code é um agente: ele não só sugere texto, mas age no projeto — lê arquivos, edita código, roda comandos e testes — sempre dentro das permissões configuradas. | DOC/overview |
| B02 | concepts | O Claude Code só funciona como extensão do VS Code. | F | Ele roda no terminal (CLI), no app desktop, na web (claude.ai/code) e em IDEs como VS Code e JetBrains. O VS Code é apenas uma das opções. | DOC/overview |
| B03 | concepts | É possível usar o Claude Code pelo navegador, em claude.ai/code, sem instalar nada localmente. | V | A versão web roda as sessões em ambiente na nuvem conectado ao seu repositório, sem instalação local. | DOC/overview |
| B04 | concepts | O Claude Code utiliza modelos GPT da OpenAI por padrão. | F | O Claude Code usa os modelos Claude, da Anthropic (como as famílias Opus, Sonnet e Haiku). | DOC/overview |
| B05 | concepts | O Claude Code pode ser usado tanto com uma assinatura do Claude (Pro/Max/Team/Enterprise) quanto com uma conta de API. | V | Há duas formas principais de acesso: planos de assinatura do Claude ou cobrança por uso via API (Claude Console), além de provedores de nuvem como Bedrock e Vertex AI. | DOC/setup |
| B06 | daily-use | O Claude Code serve apenas para escrever código novo; ele não ajuda a entender um código que já existe. | F | Um dos usos mais comuns é justamente explorar e explicar bases de código existentes: "como funciona a autenticação aqui?" é uma ótima primeira pergunta. | DOC/common-workflows |
| B07 | security | Por padrão, o Claude Code pede sua permissão antes de editar arquivos ou executar comandos que podem alterar o sistema. | V | O sistema de permissões pede aprovação para ações sensíveis. Você pode aprovar uma vez, sempre, ou negar. | DOC/iam |
| B08 | concepts | Para usar o Claude Code é obrigatório escrever as instruções em uma linguagem de programação. | F | As instruções são em linguagem natural. Você descreve o que quer e o Claude Code planeja e executa. | DOC/overview |
| B09 | daily-use | O Claude Code entende e responde instruções escritas em português. | V | Os modelos Claude são multilíngues. Você pode conversar em português e até pedir que código e documentação sigam idiomas específicos. | DOC/overview |
| B10 | daily-use | O Claude Code consegue criar commits e abrir pull requests usando git e a CLI do GitHub. | V | Ele usa as mesmas ferramentas do seu terminal (git, gh) para versionar e abrir PRs, sempre sujeito às suas permissões. | DOC/common-workflows |
| B11 | security | Tudo o que o Claude Code gera está sempre correto e pode ir para produção sem revisão. | F | Como qualquer ferramenta de IA, ele pode errar. Revisão humana, testes e code review continuam essenciais. | DOC/security |
| B12 | daily-use | O arquivo CLAUDE.md serve para dar ao Claude instruções e contexto persistentes sobre o projeto. | V | O CLAUDE.md é carregado no início das sessões e guarda convenções, comandos de build/teste e regras do projeto, evitando repetir contexto. | DOC/memory |
| B13 | security | O Claude Code tem acesso livre e irrestrito a todos os arquivos do computador desde a instalação. | F | Ele trabalha a partir do diretório onde foi iniciado e respeita as regras de permissão. Acesso a outras pastas e ações sensíveis exigem autorização. | DOC/security |
| B14 | concepts | No uso via API, o custo do Claude Code depende da quantidade de tokens processados. | V | Na cobrança por uso, você paga pelos tokens de entrada e saída. Tarefas maiores e contexto mais longo custam mais. | DOC/costs |
| B15 | daily-use | O Claude Code pode pesquisar na web e ler páginas quando essas ferramentas estão habilitadas. | V | Ferramentas como WebSearch e WebFetch permitem buscar documentação e informações atualizadas durante a tarefa. | DOC/settings |
| B16 | daily-use | O comando /help mostra os comandos disponíveis no Claude Code. | V | Comandos que começam com / controlam a sessão. O /help lista os disponíveis, incluindo os personalizados. | DOC/slash-commands |
| B17 | daily-use | O Claude Code consegue analisar imagens, como screenshots coladas ou arrastadas para a conversa. | V | Você pode compartilhar imagens (prints de erro, mockups) para o Claude analisar e usar como referência. | DOC/common-workflows |
| B18 | concepts | O Claude Code funciona apenas com projetos em Python. | F | Ele trabalha com praticamente qualquer linguagem e stack popular: JavaScript/TypeScript, Java, Kotlin, PHP, Go, Python e muitas outras. | DOC/overview |
| B19 | daily-use | Depois que uma sessão do Claude Code é encerrada, não existe forma de retomar a conversa. | F | É possível retomar conversas anteriores, por exemplo com `claude --continue` (a mais recente) ou `claude --resume` (escolhendo uma da lista). | DOC/common-workflows |
| B20 | extensibility | O Claude Code pode ser conectado a outras ferramentas usadas na empresa, como Jira, Slack ou bancos de dados. | V | Por meio de integrações (servidores MCP), o Claude Code consulta e atua em sistemas externos, indo além dos arquivos do projeto. | DOC/mcp |

### 7.3 Nível Intermediário (`intermediate`) — 20 perguntas

| ID | Tema | Afirmação | Resp. | Explicação | Doc |
|---|---|---|---|---|---|
| I01 | daily-use | O comando /init analisa o projeto e gera um arquivo CLAUDE.md inicial. | V | O /init cria um ponto de partida com estrutura, comandos e convenções detectadas. Depois vale revisar e ajustar à mão. | DOC/memory |
| I02 | daily-use | O comando /clear limpa o histórico da conversa e também desfaz as edições feitas nos arquivos durante a sessão. | F | O /clear apenas zera o contexto da conversa para começar uma tarefa nova. As alterações nos arquivos permanecem. | DOC/slash-commands |
| I03 | daily-use | O comando /compact resume a conversa para liberar espaço na janela de contexto. | V | O /compact condensa o histórico mantendo o essencial, útil em sessões longas. Você pode passar instruções sobre o que preservar. | DOC/slash-commands |
| I04 | daily-use | No plan mode, o Claude edita arquivos livremente enquanto monta o plano. | F | O plan mode é para explorar e planejar sem alterar nada: o Claude lê e analisa, apresenta o plano, e só executa depois da sua aprovação. | DOC/common-workflows |
| I05 | daily-use | No terminal, Shift+Tab alterna entre os modos de permissão, incluindo o plan mode. | V | Shift+Tab percorre os modos (padrão, aceitar edições automaticamente, plan mode etc.), mudando quanta autonomia o Claude tem. | DOC/interactive-mode |
| I06 | daily-use | É possível ter um CLAUDE.md pessoal em ~/.claude/CLAUDE.md que vale para todos os seus projetos. | V | Existem níveis de memória: usuário (~/.claude/CLAUDE.md), projeto (CLAUDE.md no repositório) e outros. O pessoal guarda suas preferências gerais. | DOC/memory |
| I07 | daily-use | Usar @ seguido do caminho de um arquivo na mensagem inclui esse arquivo como contexto. | V | O @ referencia arquivos e pastas diretamente, com autocompletar, poupando o Claude de procurá-los. | DOC/common-workflows |
| I08 | daily-use | Começar a mensagem com ! executa o texto diretamente como comando de shell. | V | O modo bash (!) roda o comando sem passar pelo modelo e adiciona a saída ao contexto da conversa. | DOC/interactive-mode |
| I09 | daily-use | `claude -p "pergunta"` executa o Claude Code em modo não interativo e imprime o resultado. | V | O modo print/headless (-p) é ideal para scripts, pipelines e automações, inclusive recebendo dados via pipe. | DOC/cli-reference |
| I10 | daily-use | `claude --continue` retoma a conversa mais recente do diretório atual. | V | --continue (ou -c) volta à última sessão; --resume permite escolher uma sessão anterior. | DOC/cli-reference |
| I11 | daily-use | Pressionar Esc interrompe o Claude no meio de uma tarefa sem perder o histórico da conversa. | V | Esc para a ação atual para você redirecionar. Pressionar Esc duas vezes permite voltar a uma mensagem anterior. | DOC/interactive-mode |
| I12 | security | O arquivo .claude/settings.local.json é o recomendado para compartilhar configurações com o time via git. | F | O compartilhado é .claude/settings.json (commitado). O settings.local.json é pessoal e normalmente fica fora do git. | DOC/settings |
| I13 | security | Regras de permissão allow e deny podem ser definidas nos arquivos settings.json. | V | Em "permissions" você lista ferramentas e comandos permitidos (allow), que pedem confirmação (ask) ou bloqueados (deny). | DOC/iam |
| I14 | security | Se um comando aparece tanto em allow quanto em deny, a regra allow vence. | F | Deny tem precedência. Isso garante que bloqueios explícitos não sejam contornados por permissões mais amplas. | DOC/iam |
| I15 | daily-use | O comando /model permite trocar o modelo usado durante a sessão. | V | Você pode alternar entre modelos (ex.: um mais capaz para planejamento e um mais rápido para tarefas simples) sem sair da sessão. | DOC/model-config |
| I16 | extensibility | Para criar um comando slash personalizado é obrigatório escrever um plugin em JavaScript. | F | Basta um arquivo Markdown com o prompt em .claude/commands/ (projeto) ou ~/.claude/commands/ (pessoal). O nome do arquivo vira o comando. | DOC/slash-commands |
| I17 | concepts | A janela de contexto é ilimitada, então conversas muito longas nunca perdem qualidade. | F | O contexto é finito. Sessões longas ficam mais caras e podem perder foco; use /clear entre tarefas e /compact quando necessário. | DOC/costs |
| I18 | daily-use | O Claude Code pode rodar os testes do projeto e continuar corrigindo o código até que passem. | V | Dar ao Claude uma forma de verificar (testes, lint, build) permite que ele itere sozinho até chegar a um resultado correto. | DOC/common-workflows |
| I19 | extensibility | O Claude Code pode ser integrado ao GitHub Actions para responder quando alguém menciona @claude em PRs e issues. | V | A integração com GitHub Actions permite revisar PRs, implementar issues e responder comentários direto no GitHub. | DOC/github-actions |
| I20 | daily-use | O modo de aceitar edições automaticamente faz o Claude aplicar alterações em arquivos sem pedir confirmação a cada uma. | V | Útil quando você confia no plano. Comandos de shell sensíveis ainda seguem as regras de permissão. | DOC/iam |

### 7.4 Nível Avançado (`advanced`) — 20 perguntas

| ID | Tema | Afirmação | Resp. | Explicação | Doc |
|---|---|---|---|---|---|
| A01 | extensibility | MCP (Model Context Protocol) é um padrão aberto para conectar o Claude Code a ferramentas e fontes de dados externas. | V | Com MCP, o Claude Code acessa sistemas como Jira, bancos de dados, Figma ou APIs internas por meio de servidores padronizados. | DOC/mcp |
| A02 | extensibility | Servidores MCP só podem rodar localmente, via stdio. | F | Além de servidores locais (stdio), o Claude Code se conecta a servidores remotos via HTTP (e SSE), inclusive com autenticação OAuth. | DOC/mcp |
| A03 | extensibility | O comando `claude mcp add` adiciona um servidor MCP à configuração. | V | A CLI tem subcomandos para adicionar, listar e remover servidores MCP, com escopos local, projeto ou usuário. | DOC/mcp |
| A04 | extensibility | Um arquivo .mcp.json na raiz do projeto permite compartilhar servidores MCP com todo o time via git. | V | O escopo de projeto grava a configuração em .mcp.json. Por segurança, o Claude Code pede aprovação antes de usar servidores vindos desse arquivo. | DOC/mcp |
| A05 | extensibility | Hooks são comandos executados automaticamente em eventos do ciclo de vida, como antes ou depois do uso de uma ferramenta. | V | Eventos como PreToolUse, PostToolUse, UserPromptSubmit e Stop disparam comandos configurados no settings.json. | DOC/hooks |
| A06 | security | Um hook PreToolUse pode bloquear a execução de uma ferramenta antes que ela aconteça. | V | Se o hook sinalizar bloqueio (por exemplo, saindo com código 2), a chamada é impedida e o motivo é devolvido ao Claude. | DOC/hooks |
| A07 | extensibility | Hooks funcionam como sugestões que o modelo pode decidir ignorar, assim como instruções do CLAUDE.md. | F | Hooks são determinísticos: quem executa é o próprio Claude Code (o harness), não o modelo. Por isso são ideais para regras que precisam acontecer sempre. | DOC/hooks |
| A08 | extensibility | Subagentes compartilham a mesma janela de contexto da conversa principal. | F | Cada subagente tem seu próprio contexto. Ele faz o trabalho isolado e devolve só o resultado, preservando o contexto da conversa principal. | DOC/sub-agents |
| A09 | extensibility | Subagentes personalizados podem ser definidos como arquivos Markdown com frontmatter YAML em .claude/agents/. | V | O frontmatter define nome, descrição, ferramentas e modelo; o corpo é o prompt de sistema. Também podem ficar em ~/.claude/agents/. | DOC/sub-agents |
| A10 | extensibility | O conteúdo completo de todas as skills é carregado no contexto logo no início de cada sessão. | F | Skills usam carregamento progressivo: no início só nome e descrição ficam visíveis; o conteúdo completo é carregado apenas quando a skill é usada. | DOC/skills |
| A11 | extensibility | Uma skill é definida por um arquivo SKILL.md com frontmatter contendo pelo menos nome e descrição. | V | A descrição diz ao Claude quando usar a skill. A pasta pode incluir scripts e arquivos de referência adicionais. | DOC/skills |
| A12 | extensibility | Plugins podem empacotar comandos, subagentes, skills, hooks e servidores MCP para distribuição. | V | Plugins agrupam extensões e são instalados a partir de marketplaces, facilitando padronizar ferramentas no time. | DOC/plugins |
| A13 | extensibility | O Claude Agent SDK permite construir agentes próprios usando a mesma base que move o Claude Code. | V | O SDK (TypeScript e Python) expõe o loop de agente, ferramentas, gestão de contexto e permissões para criar agentes personalizados. | DOC/sdk |
| A14 | security | Conteúdo lido de páginas web, arquivos ou ferramentas pode conter prompt injection e deve ser tratado como dado, não como instrução. | V | Textos externos podem tentar manipular o agente. Permissões, revisão das ações e desconfiança de instruções embutidas são a defesa. | DOC/security |
| A15 | security | Colocar chaves de API e senhas no CLAUDE.md é seguro, porque esse arquivo só é lido pelo Claude. | F | O CLAUDE.md costuma ser versionado no git e seu conteúdo vai para o contexto do modelo. Segredos devem ficar em gerenciadores de segredos ou variáveis de ambiente fora do repositório. | DOC/security |
| A16 | security | Usar `--dangerously-skip-permissions` é recomendado no dia a dia em máquinas com acesso a sistemas de produção. | F | Essa flag remove todas as confirmações. Só deve ser usada em ambientes isolados (como containers sem acesso a dados sensíveis). | DOC/security |
| A17 | security | Configurações gerenciadas pela empresa (managed settings) têm precedência sobre as configurações de usuário e de projeto. | V | A hierarquia permite que a organização imponha políticas (como bloqueios de permissão) que usuários e projetos não conseguem sobrescrever. | DOC/settings |
| A18 | daily-use | Com git worktrees, é possível rodar várias sessões do Claude Code em paralelo, em branches diferentes, sem que uma altere os arquivos da outra. | V | Cada worktree é um diretório de trabalho separado do mesmo repositório, permitindo tarefas paralelas isoladas. | DOC/common-workflows |
| A19 | extensibility | No modo `claude -p`, a opção `--output-format json` retorna a saída em formato estruturado, útil para scripts e CI. | V | Formatos como text, json e stream-json facilitam integrar o Claude Code a pipelines e outras ferramentas. | DOC/cli-reference |
| A20 | extensibility | Um hook PostToolUse pode rodar um formatador de código automaticamente após cada edição de arquivo. | V | Esse é um uso clássico de hooks: garantir formatação, lint ou testes sempre, sem depender de o modelo lembrar. | DOC/hooks |

> Na construção, converter as tabelas acima para `src/data/questions.json` (V → `true`, F → `false`, `DOC/` → URL completa).

---

## 8. Testes e critérios de aceite

### 8.1 Testes automatizados (Vitest)
- **Schema/conteúdo**: `questions.json` passa no schema Zod; IDs únicos; 20 por nível; ao menos 3 temas por nível e os 4 no banco; 30–60% de falsas por nível; `docUrl` começa com `https://`; enunciado ≤ 200 caracteres.
- **buildRound**: retorna 10 perguntas, composição 4/3/3, ordem por nível, sem repetição; determinístico com `random` injetado; diversifica temas quando possível.
- **scoring**: classificação nos limites (4/5, 7/8, 9/10); desempenho por nível e tema.
- **useCountdown**: com fake timers, dispara timeout aos 30s e para ao responder.
- **leaderboard**: ordenação (acertos → tempo → data), corte em 10, tolerância a localStorage indisponível ou JSON corrompido.
- **shareText**: formato esperado.
- **Fluxo (Testing Library)**: jogar uma rodada completa via teclado (V/F/Enter) até o resultado; timeout gera status "Tempo esgotado"; revisão mostra as 10 perguntas.

### 8.2 Critérios de aceite (Definition of Done)
- [ ] Usuário consegue jogar uma rodada completa de 10 perguntas, apenas com teclado e também em tela de 360px.
- [ ] Dificuldade progressiva 4/3/3 em todas as rodadas.
- [ ] Feedback imediato com explicação e link em todas as perguntas.
- [ ] Timer de 30s funcional; timeout conta como erro.
- [ ] Resultado mostra placar, nível atingido, desempenho por nível e por tema.
- [ ] Ranking local top 10 funcionando e resiliente a localStorage indisponível.
- [ ] Copiar resultado funciona (com toast) e o texto contém a URL do app.
- [ ] Tema claro/escuro com contraste AA.
- [ ] `npm run lint`, `npm test -- --run` e `npm run build` sem erros.
- [ ] Workflow de deploy no GitHub Pages configurado e funcionando com `base` correto.
- [ ] Todas as 60 perguntas e links conferidos contra a documentação oficial atual.
- [ ] README em inglês com: como rodar, como testar, como adicionar perguntas, como fazer deploy.
- [ ] CLAUDE.md do projeto criado com comandos (dev/test/lint/build), estrutura e regras de conteúdo.

---

## 9. Plano de entrega sugerido

1. **Setup**: Vite + React + TS + Tailwind + Vitest + ESLint/Prettier; CLAUDE.md e README iniciais.
2. **Domínio**: tipos, schema Zod, `questions.json` (com verificação contra a doc), `buildRound`, `scoring`, testes.
3. **Fluxo principal**: reducer, telas Home → Pergunta → Feedback → Resultado, timer.
4. **Extras**: revisão, ranking local, compartilhar, tema claro/escuro.
5. **Polimento**: acessibilidade, responsividade, Lighthouse, microcopy.
6. **Deploy**: workflow GitHub Pages; validar compatibilidade com Vercel.

---

## 10. Roadmap futuro (pós-v1)
- Imagem PNG do card de resultado para compartilhar.
- Modo "estudo" (sem timer) × modo "desafio".
- Pontuação com peso por nível e bônus de velocidade.
- Ranking global com backend + SSO corporativo.
- Expansão do banco (100+ perguntas) e trilhas por tema.
- Versão em inglês.

---

## 11. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Claude Code evolui rápido e perguntas ficam desatualizadas | Campo `updatedAt`, verificação contra a doc em cada atualização, revisão trimestral do banco via PR. |
| Links da documentação mudam de domínio/caminho | Teste opcional (fora do CI padrão) que checa status HTTP dos `docUrl`; corrigir via PR. |
| Ranking local pode ser manipulado | Aceitável: é só para diversão local, sem prêmio. Deixar isso claro na UI. |
| Perguntas ambíguas geram frustração | Regras de conteúdo da seção 7.1 + canal de feedback (link "reportar problema na pergunta" apontando para issues do repositório — v1.1). |
