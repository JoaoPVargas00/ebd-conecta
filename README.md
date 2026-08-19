# EBD Jovens Nova Vida — Conecta

Aplicação web para organizar e tornar mais interativa a Escola Bíblica Dominical dos jovens da Igreja Nova Vida.

O **EBD Conecta** reúne controle de presença, QR Code, quizzes, XP, ranking e administração das aulas em um único lugar. O projeto possui autenticação real, banco de dados online e pode ser instalado na tela inicial do celular.

## Aplicação publicada

**Acesse:** [https://ebd-conecta-nova-vida.vercel.app](https://ebd-conecta-nova-vida.vercel.app)

## Principais recursos

### Para os jovens

- Criação de conta e acesso com e-mail e senha;
- Check-in de presença por código;
- Check-in por QR Code gerado para cada aula;
- Histórico individual de presenças;
- Sistema de XP e níveis;
- Quiz semanal com quatro alternativas;
- XP adicional ao acertar o quiz;
- Instalação do aplicativo na tela inicial do celular.

### Para líderes e administradores

- Painel administrativo protegido;
- Cadastro de novas EBDs;
- Edição do título, tema e referência bíblica das aulas;
- Abertura e encerramento do check-in;
- QR Code exclusivo para cada EBD;
- Visualização dos jovens cadastrados;
- Histórico geral de presenças;
- Ranking Top 3 — **Destaques da EBD**;
- Criação e publicação de quizzes;
- Indicadores de participação e XP da turma.

## Tecnologias utilizadas

- **React 19** — construção da interface;
- **TypeScript** — tipagem e segurança no código;
- **Vite** — ambiente de desenvolvimento e build;
- **Supabase** — autenticação, PostgreSQL, funções RPC e segurança RLS;
- **qrcode.react** — geração dos QR Codes;
- **CSS responsivo** — adaptação para computador e celular;
- **PWA / Service Worker** — instalação na tela inicial e suporte básico de cache;
- **Vercel** — hospedagem e publicação automática;
- **GitHub** — versionamento e armazenamento do código.

## Banco de dados

O Supabase armazena os dados nas seguintes tabelas:

- `perfis` — nome, e-mail e tipo de usuário (`jovem` ou `lider`);
- `ebds` — aulas, temas, referências, datas e códigos de check-in;
- `presencas` — check-ins e XP recebido por presença;
- `quizzes` — perguntas, alternativas e resposta correta;
- `quiz_respostas` — respostas dos jovens e XP recebido.

As operações importantes utilizam **Row Level Security (RLS)** e funções do PostgreSQL. A resposta correta dos quizzes é verificada no banco de dados e não é enviada junto com a pergunta para o navegador.

## Como executar no computador

### Requisitos

- [Node.js](https://nodejs.org/) instalado;
- Uma conta e um projeto no [Supabase](https://supabase.com/);
- Git instalado, caso queira clonar o repositório.

### 1. Clone o projeto

```bash
git clone https://github.com/JoaoPVargas00/ebd-conecta.git
cd ebd-conecta
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo chamado `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL
```

Use somente a chave pública/publishable no aplicativo. Nunca coloque a `service_role` no código do frontend ou no GitHub.

### 4. Prepare o Supabase

Crie as tabelas principais do EBD Conecta no **SQL Editor** do Supabase. Para ativar o quiz, execute também o arquivo:

```text
supabase/quiz.sql
```

### 5. Inicie o aplicativo

```bash
npm run dev
```

Abra o endereço exibido no terminal, normalmente `http://localhost:5173`.

## Comandos disponíveis

```bash
npm run dev      # inicia o ambiente de desenvolvimento
npm run build    # gera e valida a versão de produção
npm run preview  # abre localmente a versão de produção
npm run lint     # verifica a qualidade do código
```

## Publicação na Vercel

1. Envie o projeto para um repositório no GitHub;
2. Importe o repositório na Vercel;
3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` em **Environment Variables**;
4. Faça um novo deploy;
5. A cada `git push` na branch `main`, a Vercel publicará a nova versão automaticamente.

## Como instalar no celular

### Android

Abra o site no Chrome, toque em **Instalar app** ou no menu `⋮` e escolha **Adicionar à tela inicial**.

### iPhone

Abra o site no Safari, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.

## Estrutura principal

```text
public/
  manifest.webmanifest   # informações do aplicativo instalável
  sw.js                  # service worker
src/
  App.tsx                # telas principais e painéis
  Quiz.tsx               # criação e resposta dos quizzes
  InstalarApp.tsx        # instalação na tela inicial
  supabase.ts            # conexão com o Supabase
  App.css                # estilos gerais
  lider.css              # estilos do painel do líder
  quiz.css               # estilos dos quizzes
supabase/
  quiz.sql               # tabelas, políticas e funções do quiz
```

## Segurança

- O arquivo `.env.local` não deve ser enviado ao GitHub;
- A chave `service_role` nunca deve ser utilizada no navegador;
- Líderes e jovens possuem permissões diferentes;
- O Supabase Auth controla as sessões dos usuários;
- As políticas RLS limitam o acesso aos registros;
- Check-ins e respostas de quizzes são validados pelo banco de dados.

## Próximas melhorias

- Conquistas e medalhas automáticas;
- Relatórios mensais em PDF;
- Notificações sobre as próximas aulas;
- Mais perguntas em cada quiz;
- Recuperação de senha;
- Painel com frequência por período.

## Autor

Desenvolvido por **João Pedro Vargas** para a **EBD Jovens Nova Vida**.

> “Conectados na Palavra, crescendo juntos.”
