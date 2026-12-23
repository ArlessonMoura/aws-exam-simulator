# AWS Certification Simulator

Plataforma de estudos para certificações AWS com simulados interativos.

## Visão Geral

O AWS Certification Simulator é uma aplicação web para estudar para certificações AWS. Estudantes escolhem certificações e domínios do banco Supabase para iniciar treino ou simulado; somente a conta administradora master importa pacotes JSON para povoar esse banco.

## Funcionalidades disponíveis

- Modo treino com correção imediata e explicação
- Modo simulado com cronômetro, painel de navegação por questão, marcação para revisão e entrega
- Resultado com acertos, erros, questões pendentes e percentual
- Revisão por questão com resposta selecionada, resposta correta e explicação
- Interface responsiva com tema neon e animações, respeitando movimento reduzido
- Banco Supabase: seleção de certificação/domínio, treino e simulados (após configurar o projeto e cadastrar questões)
- Login Google, persistência de resultados e respostas dos simulados Supabase, com dashboard de desempenho
- Administração master para gerenciar perfis, importar pacotes JSON, copiar um prompt de criação de questões e consultar métricas de atividade/desempenho
- Importação em lote dos pacotes JSON pelo painel master ou pelo comando local `npm run import:questions`

## Stack Tecnológica

- HTML5
- CSS3
- JavaScript Vanilla
- Bootstrap 5
- Bootstrap Icons
- Vite
- Supabase

## Estrutura do Projeto

```
src/
├── js/              # Lógica JavaScript modular
│   ├── app.js       # Ponto de entrada
│   ├── config/      # Configurações
│   ├── data/        # Dados estáticos
│   ├── services/    # Serviços de negócio
│   ├── repositories/ # Acesso a dados
│   ├── quiz/        # Motor de prova
│   ├── auth/        # Autenticação
│   ├── dashboard/   # Dashboard
│   ├── ui/          # Componentes UI
│   └── utils/       # Utilitários
├── css/             # Estilos
└── assets/          # Assets estáticos
```

## Instalação

### 1. Clonar e instalar

Requisitos: Git, Node.js 22 ou superior e uma conta Supabase se quiser usar o banco de questões.

```bash
git clone https://github.com/ArlessonMoura/aws-exam-simulator.git
cd aws-exam-simulator
npm install
```

### 2. Criar e configurar o Supabase

No Supabase Dashboard, crie um projeto e aguarde até o estado ficar **Active**. No projeto, abra **SQL Editor → New query**, copie todo o conteúdo de [`supabase/migrations/20261223000000_aws_exam_simulator_setup.sql`](supabase/migrations/20261223000000_aws_exam_simulator_setup.sql), cole no editor e execute.

Esse arquivo único configura tabelas, RLS, políticas, certificações/domínios, índices e permissões do importador. Ele é para **uma instalação nova**; não o execute como atualização de um banco já existente e nunca apague tabelas para reaplicar. As camadas incrementais de desenvolvimento ficam na pasta local ignorada `supabase/migrations-local/` e não são incluídas no Git.

Configure o acesso local do frontend:

```bash
cp .env.example .env
```

No Supabase, copie o **Project URL** e a chave pública **Publishable** (ou `anon` legada) e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env`. Não coloque `Secret`, `service_role`, Google Client Secret nem senha do banco nesse arquivo. `.env` é local e ignorado pelo Git.

### 3. Configurar o login Google (opcional)

O app pode carregar as questões sem login. OAuth é necessário para salvar resultados de simulados e usar o histórico/dashboard.

1. No Google Cloud Console, configure a tela de consentimento e crie uma credencial OAuth **Web application**.
2. Em **Authorized JavaScript origins**, adicione `http://localhost:5173`. Após publicar, adicione também a origem Netlify, por exemplo `https://seu-site.netlify.app`.
3. Em **Authorized redirect URIs**, adicione o callback indicado em **Supabase → Authentication → Sign In / Providers → Google**. Normalmente é `https://<project-ref>.supabase.co/auth/v1/callback`.
4. No Supabase, habilite Google no provedor de autenticação e informe o Google Client ID e Client Secret. O Client Secret fica apenas no painel do Supabase; nunca no repositório, frontend ou Netlify.
5. Em **Authentication → URL Configuration**, mantenha `http://localhost:5173` entre os Redirect URLs. Defina o Site URL e os Redirect URLs de produção quando souber o domínio Netlify; permita o domínio exato, por exemplo `https://seu-site.netlify.app/**`.

Os detalhes de migrations, importação, segurança e verificação estão em [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

### 4. Habilitar a administração master

A conta `arlessonmss@gmail.com` recebe acesso ao painel master para gerenciar perfis, importar pacotes JSON por certificação e copiar um prompt de criação de questões com o modelo JSON. A importação e a administração são verificadas pela Supabase Edge Function; não exponha a chave `service_role` no `.env` do frontend nem no Netlify.

Para o projeto Supabase existente deste repositório, a rotina de importação está registrada na camada local `supabase/migrations-local/20261223000007_admin_question_import.sql` (ignorada pelo Git) e já foi aplicada ao projeto ativo. A migration de perfis `supabase/migrations-local/20261223000006_admin_user_profiles.sql` também é local; aplique-a apenas se a função de listagem de perfis ainda não estiver instalada. Em uma instalação nova, use o instalador consolidado acima, que já contém ambas as funções. Depois, publique a Edge Function `admin-users` no projeto Supabase:

```bash
supabase functions deploy admin-users
```

Uma instalação nova já terá a função SQL incluída no instalador consolidado. O deploy da Edge Function continua necessário. A função usa `SUPABASE_SERVICE_ROLE_KEY` fornecida pelo runtime do Supabase; essa chave nunca deve ir para o frontend ou Netlify. O guia detalhado está em [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

### 5. Rodar, testar e compilar

```bash
npm run dev
npm test
npm run build
```

### 6. Publicar no Netlify (opcional)

Conecte o repositório no Netlify e configure:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- Variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, com os valores públicos do projeto Supabase.

Depois do primeiro deploy, adicione o domínio Netlify às origens autorizadas no Google Cloud e aos Site URL/Redirect URLs do Supabase. Não cadastre secrets do Supabase ou do Google no Netlify para este frontend.

### 7. Importar questões (opcional)

O instalador SQL cria as tabelas e certificações, não inclui pacotes de questões. Questões podem ser adicionadas pelo painel master ou pelo importador local. Para o CLI, coloque os JSONs em `local-questions/<CERTIFICACAO>/<DOMINIO>/`. Crie `.env.import` a partir do modelo e preencha URL e chave privilegiada do Supabase apenas para o processo local:

```bash
cp .env.import.example .env.import
```

Depois execute:

```bash
npm run import:questions
npm run import:questions -- --apply
```

O primeiro comando só valida e mostra a prévia; `--apply` grava no banco. A importação administrativa exige selecionar a certificação, informar `dominio` válido em cada questão e confirmar a prévia. `local-questions/` e `.env.import` são locais e ignorados pelo Git. O arquivo `.env.import.example` contém apenas placeholders e pode ser versionado. Apague `.env.import` depois de importar. Veja [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) para instruções detalhadas.

## Formato JSON

Os fluxos de importação master/CLI aceitam pacotes JSON com o seguinte formato:

```json
{
  "nomeSimulado": "AWS Certified AI Practitioner (AIF-C01)",
  "descricao": "Descrição do simulado.",
  "tags": ["AWS", "AI Practitioner", "AIF-C01"],
  "questoes": [
    {
      "id": 1,
      "dominio": "machine-learning",
      "enunciado": "Texto da questão.",
      "tipo": "unica",
      "alternativas": [
        {
          "id": "a",
          "texto": "Alternativa A"
        },
        {
          "id": "b",
          "texto": "Alternativa B"
        },
        {
          "id": "c",
          "texto": "Alternativa C"
        },
        {
          "id": "d",
          "texto": "Alternativa D"
        }
      ],
      "respostasCorretas": ["b"],
      "explicacao": "a: incorreta, pois [...]. b: correta, pois [...]. c: incorreta, pois [...]. d: incorreta, pois [...]."
    }
  ]
}
```

Para mais detalhes, consulte [docs/JSON_FORMAT.md](docs/JSON_FORMAT.md).

## Configuração do Supabase

Consulte [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) para instruções completas de configuração do Supabase.

## Modos de Estudo

### Modo Treino

- Responda questões com correção imediata
- Veja explicações detalhadas
- Navegue livremente entre questões
- Ideal para aprendizado

### Modo Simulado

- Simula uma prova real
- Cronômetro regressivo
- Sem correção durante a prova
- Painel de navegação
- Marcação para revisão
- Correção apenas ao entregar

## Documentação

- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) - Plano de implementação
- [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) - Status da implementação
- [ARCHITECTURE.md](ARCHITECTURE.md) - Arquitetura do sistema
- [docs/JSON_FORMAT.md](docs/JSON_FORMAT.md) - Formato JSON aceito
- [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) - Setup do Supabase

## Design System

O projeto utiliza uma identidade visual moderna com:

- **Dark Theme**: Tema escuro profissional
- **Electric Accents**: Acentos elétricos de alto contraste
- **Claymorphism**: Estilo com profundidade e volume
- **AWS-inspired**: Elementos visuais inspirados na AWS

## Responsividade

A aplicação usa o sistema de grid, breakpoints e utilitários responsivos do Bootstrap 5 (mobile-first) como base. É permitido personalizar um breakpoint com `@media` quando necessário para refinar o layout em telas pequenas, especialmente no viewport do iPhone SE de primeira geração; mantenha essa exceção pontual e não substitua o grid responsivo do Bootstrap.

Validar as telas e os fluxos principais também no viewport de 320 × 568 CSS px, correspondente ao iPhone SE de primeira geração. Conteúdo e controles devem permanecer acessíveis sem corte horizontal nem rolagem horizontal da página.

## Acessibilidade

- Labels em todos os inputs
- Navegação por teclado
- Alto contraste
- ARIA attributes
- Suporte a prefers-reduced-motion

## Segurança

- Validação robusta de JSON
- Sanitização de conteúdo
- Row Level Security (RLS) no Supabase
- Autenticação via Google OAuth
- Nunca expor secrets no frontend

## Desenvolvimento

O projeto segue uma arquitetura modular com separação clara de responsabilidades:

- **UI Components**: Interface visual
- **Services**: Lógica de negócio
- **Repositories**: Acesso a dados
- **Quiz Engine**: Motor de prova independente
- **Auth**: Autenticação e sessão
- **Dashboard**: Análise de desempenho

## Status do Projeto

🚧 **Em Desenvolvimento**

O fluxo do estudante usa questões Supabase; o JSON é importado pelo painel master ou pelo CLI. A gravação das tentativas e o dashboard exigem autenticação Google e configuração real do Supabase; ainda precisam de validação ponta a ponta no projeto configurado. Consulte [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

## Licença

Este projeto é para fins educacionais.

## Suporte

Para questões ou problemas, consulte a documentação ou abra uma issue.
