# EBD Jovens Nova Vida — Conecta

Aplicação web criada para organizar e tornar mais interativa a Escola Bíblica Dominical dos jovens da Igreja Nova Vida.

O **EBD Conecta** reúne presença por QR Code, gerenciamento de aulas, quizzes, XP, ranking, conquistas e acompanhamento dos jovens em um único lugar. O projeto possui autenticação real, banco de dados online, painel administrativo responsivo e pode ser instalado como aplicativo no celular.

## Aplicação publicada

**Acesse:** [https://ebd-conecta-nova-vida.vercel.app](https://ebd-conecta-nova-vida.vercel.app)

## Principais recursos

### Para os jovens

- Criação de conta e login com e-mail e senha;
- Check-in de presença digitando o código da aula;
- Check-in pelo QR Code exclusivo de cada EBD;
- Histórico individual de presenças;
- Visualização de frequência, XP e evolução;
- Quiz da semana com alternativas;
- XP adicional ao responder corretamente;
- Sistema de conquistas e medalhas;
- Ranking de participação;
- Instalação do EBD Conecta na tela inicial do celular;
- Ícone personalizado da EBD Jovens Nova Vida quando o app é instalado.

### Para líderes e administradores

- Painel administrativo protegido por tipo de usuário;
- Dashboard com indicadores da turma;
- Quantidade de jovens, aulas, presenças e frequência média;
- Ranking **Top 3 — Destaques da EBD**;
- Cadastro de novas aulas;
- Edição de título, tema, referência bíblica, data e horário;
- Exclusão segura de aulas sem presenças vinculadas;
- Abertura, encerramento e reabertura do check-in;
- QR Code gerado automaticamente para cada aula;
- Busca de EBD por título, tema ou código;
- Filtros para aulas ativas e encerradas;
- Contagem de presenças por aula;
- Gerenciamento e acompanhamento dos jovens cadastrados;
- Consulta do histórico geral de presenças;
- Criação e publicação de quizzes;
- Acompanhamento de conquistas, participação e XP.

## Melhorias recentes

- Novo visual da área **Gerenciar EBDs**;
- Cartões de resumo com total de aulas, check-ins abertos e presenças;
- Busca e filtros para localizar aulas rapidamente;
- Edição completa de data e horário;
- Correção do fuso horário de Brasília, impedindo que `09:30` seja exibido como `06:30`;
- Script seguro para corrigir os horários das aulas antigas uma única vez;
- Tela de jovens mais completa e informativa;
- Área de quizzes renovada;
- Painel de conquistas aprimorado;
- Dashboard administrativo com informações mais úteis;
- Identidade visual da EBD Jovens Nova Vida no aplicativo instalado.

## Tecnologias utilizadas

- **React 19** — construção da interface;
- **TypeScript 6** — tipagem e segurança no código;
- **Vite 8** — ambiente de desenvolvimento e geração da versão de produção;
- **Supabase** — autenticação, PostgreSQL, funções RPC e segurança RLS;
- **qrcode.react** — geração dos QR Codes;
- **CSS responsivo** — adaptação para computador, tablet e celular;
- **PWA / Service Worker** — instalação na tela inicial e cache básico;
- **Vercel** — hospedagem e publicação automática;
- **GitHub** — versionamento e armazenamento do código.

## Banco de dados

O Supabase armazena os dados nas seguintes tabelas:

- `perfis` — nome, e-mail e tipo de usuário (`jovem` ou `lider`);
- `ebds` — aulas, temas, referências, datas, horários e códigos de check-in;
- `presencas` — check-ins e XP recebido por presença;
- `quizzes` — perguntas, alternativas e resposta correta;
- `quiz_respostas` — respostas dos jovens e XP recebido;
- `app_migrations` — controle de correções executadas somente uma vez.

As operações importantes utilizam **Row Level Security (RLS)** e funções do PostgreSQL. A resposta correta dos quizzes é verificada no banco de dados e não é enviada junto com a pergunta para o navegador.

## Como executar no computador

### Requisitos

- [Node.js](https://nodejs.org/) instalado;
- Uma conta e um projeto no [Supabase](https://supabase.com/);
- Git instalado para clonar e versionar o projeto.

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

Use somente a chave pública/publishable no frontend. Nunca coloque a chave `service_role` no código ou no GitHub.

### 4. Prepare o Supabase

No **SQL Editor** do Supabase, execute os scripts necessários da pasta `supabase`:

```text
supabase/quiz.sql
supabase/corrigir_horarios.sql
```

- `quiz.sql` cria as tabelas, funções e políticas utilizadas pelo quiz;
- `corrigir_horarios.sql` ajusta em três horas os registros antigos afetados pelo fuso horário e registra a execução para não repetir a correção.

> O script `corrigir_horarios.sql` é destinado ao banco que possuía aulas antigas exibidas três horas antes do horário correto.

### 5. Inicie o aplicativo

```bash
npm run dev
```

Abra o endereço exibido no terminal, normalmente `http://localhost:5173`.

## Comandos disponíveis

```bash
npm run dev      # inicia o ambiente de desenvolvimento
npm run build    # valida e gera a versão de produção
npm run preview  # abre localmente a versão de produção
npm run lint     # verifica a qualidade do código
```

## Publicação na Vercel

1. Envie o projeto para um repositório no GitHub;
2. Importe ou conecte o repositório na Vercel;
3. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` em **Environment Variables**;
4. Faça um novo deploy;
5. A cada `git push` na branch `main`, a Vercel publicará a nova versão automaticamente.

## Como instalar no celular

### Android

Abra o site no Chrome, toque em **Instalar app** ou abra o menu `⋮` e escolha **Adicionar à tela inicial**.

### iPhone

Abra o site no Safari, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.

Depois da instalação, o aplicativo aparecerá com o ícone personalizado da EBD Jovens Nova Vida.

## Estrutura principal

```text
public/
  icons/                 # ícones personalizados do aplicativo
  manifest.webmanifest   # nome, cores e ícones do PWA
  sw.js                  # service worker
src/
  App.tsx                # autenticação, dashboard e gerenciamento de EBDs
  PainelJovens.tsx       # gerenciamento e acompanhamento dos jovens
  Quiz.tsx               # criação e participação nos quizzes
  Conquistas.tsx         # conquistas dos jovens
  InstalarApp.tsx        # instalação na tela inicial
  supabase.ts            # conexão com o Supabase
  App.css                # estilos gerais
  lider.css              # estilos do painel do líder
  gestao.css             # estilos das telas de gerenciamento
  quiz.css               # estilos dos quizzes
supabase/
  quiz.sql               # banco, políticas e funções do quiz
  corrigir_horarios.sql  # correção única das aulas antigas
```

## Segurança

- O arquivo `.env.local` está protegido pelo `.gitignore` e não deve ser enviado ao GitHub;
- A chave `service_role` nunca deve ser utilizada no navegador;
- Líderes e jovens possuem permissões diferentes;
- O Supabase Auth controla as sessões dos usuários;
- As políticas RLS limitam o acesso aos registros;
- Check-ins e respostas dos quizzes são validados pelo banco de dados;
- A exclusão de uma EBD é bloqueada quando existem presenças vinculadas, preservando o histórico.

## Próximas melhorias

- Relatórios mensais e exportação em PDF;
- Notificações sobre as próximas aulas;
- Recuperação de senha;
- Mais perguntas em cada quiz;
- Filtros de frequência por mês e período;
- Personalização de foto de perfil.

## Autor

Desenvolvido por **João Pedro Vargas** para a **EBD Jovens Nova Vida**.

> “Conectados na Palavra, crescendo juntos.”
