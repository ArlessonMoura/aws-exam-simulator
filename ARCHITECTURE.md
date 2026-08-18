# Architecture

## Visão Geral

O AWS Exam Simulator é uma aplicação web modular construída com HTML5, CSS3, JavaScript Vanilla, Bootstrap e Supabase. A arquitetura foi projetada para ser simples de manter, evoluir e estender.

## Stack Tecnológica

- **HTML5**: Estrutura semântica
- **CSS3**: Estilos e animações
- **JavaScript Vanilla**: Lógica da aplicação
- **Bootstrap 5**: Framework CSS e componentes UI
- **Bootstrap Icons**: Ícones
- **Vite**: Build tool e dev server
- **Supabase**: Backend como serviço (banco de dados, autenticação)

## Estrutura de Diretórios

```
src/
├── js/
│   ├── app.js                    # Ponto de entrada principal
│   ├── config/
│   │   └── certificationConfig.js # Configuração de certificações AWS
│   ├── data/
│   │   └── certifications.js      # Dados de certificações
│   ├── services/
│   │   └── ...                    # Serviços de negócio
│   ├── repositories/
│   │   ├── supabaseClient.js      # Cliente Supabase
│   │   ├── certificationRepository.js
│   │   ├── questionRepository.js
│   │   ├── examRepository.js
│   │   └── resultRepository.js
│   ├── quiz/
│   │   ├── quizEngine.js          # Motor de prova
│   │   ├── quizModel.js           # Modelo interno de questão
│   │   ├── trainingMode.js        # Modo treino
│   │   └── examMode.js            # Modo simulado
│   ├── auth/
│   │   ├── authService.js         # Serviço de autenticação
│   │   └── authUI.js              # UI de autenticação
│   ├── dashboard/
│   │   ├── dashboardService.js    # Serviço de dashboard
│   │   └── dashboardUI.js         # UI de dashboard
│   ├── ui/
│   │   ├── jsonUpload.js          # UI de upload JSON
│   │   ├── supabaseFlow.js        # UI de fluxo Supabase
│   │   ├── certificationSelection.js
│   │   ├── domainSelection.js
│   │   ├── trainingUI.js          # UI de modo treino
│   │   ├── examUI.js              # UI de modo simulado
│   │   ├── offcanvas.js           # Offcanvas
│   │   └── navigation.js          # Navegação
│   └── utils/
│       ├── jsonValidator.js       # Validador de JSON
│       ├── timer.js               # Cronômetro
│       └── sanitizers.js          # Sanitização de conteúdo
│
├── css/
│   ├── main.css                   # Estilos principais
│   ├── claymorphism.css           # Estilos claymorphism
│   └── animations.css            # Animações
│
└── assets/
    └── ...                        # Imagens, fontes, etc.

docs/
├── JSON_FORMAT.md                 # Documentação do formato JSON
└── SUPABASE_SETUP.md              # Documentação de setup do Supabase
```

## Arquitetura Frontend

### Separação de Responsabilidades

A aplicação segue o princípio de separação de responsabilidades com módulos independentes:

1. **UI**: Componentes visuais e interação com usuário
2. **Services**: Lógica de negócio
3. **Repositories**: Acesso a dados (Supabase)
4. **Utils**: Funções utilitárias
5. **Quiz**: Motor de prova independente
6. **Auth**: Autenticação e gerenciamento de sessão
7. **Dashboard**: Análise de desempenho

### Fluxo de Dados

```
Usuario
   ↓
UI Components
   ↓
Services / Quiz Engine
   ↓
Repositories (Supabase)
   ↓
Database
```

## Quiz Engine

O Quiz Engine é o coração da aplicação, responsável por gerenciar provas independentemente da fonte de questões.

### Responsabilidades

- Gerenciar questões
- Controlar questão atual
- Armazenar respostas do usuário
- Calcular progresso
- Gerenciar navegação
- Controlar marcações (revisão)
- Gerenciar estado da prova
- Calcular resultados
- Suportar modos de prova (treino/simulado)
- Gerenciar timer regressivo
- Fornecer callbacks para eventos

### Independência de Fonte

O Quiz Engine não sabe se as questões vieram de:
- Upload JSON
- Banco Supabase

Ele trabalha sempre com o **Quiz Model** interno.

### Componentes

#### Question
Modelo interno de questão com métodos para:
- Verificar correção de respostas
- Identificar respostas erradas
- Comparar conjuntos de respostas

#### QuestionResult
Resultado individual de uma questão com:
- Respostas do usuário
- Status de correção
- Timestamp

#### QuizResult
Resultado geral do quiz com:
- Estatísticas gerais (acertos, erros, não respondidas)
- Porcentagem de acertos
- Duração
- Desempenho por domínio
- Histórico de resultados por questão

#### QuizConfig
Configuração do quiz com:
- Modo (treino/simulado)
- Quantidade de questões
- Limite de tempo
- Certificação e domínio
- Opções de embaralhamento

## JSON → Supabase

### Fluxo JSON

```
JSON (usuário)
   ↓
File Upload Handler
   ↓
Validator (jsonValidator.js)
   ↓
Sanitização
   ↓
Adapter/Normalizer
   ↓
Quiz Model
   ↓
Quiz Engine
```

### Fluxo Supabase

```
Supabase
   ↓
Repository
   ↓
Normalizer
   ↓
Quiz Model
   ↓
Quiz Engine
```

Ambos os fluxos chegam ao mesmo modelo interno, permitindo que o Quiz Engine seja agnóstico à fonte.

## Quiz Model

Modelo interno consistente de questão:

```javascript
{
  id: string | number,
  enunciado: string,
  tipo: 'unica' | 'multipla',
  alternativas: [
    {
      id: string,
      texto: string
    }
  ],
  respostasCorretas: string[],
  explicacao: string,
  certification: string | null,
  domain: string | null
}
```

`certification` e `domain` podem ser `null` quando a origem for JSON.

## Modelo de Dados Supabase

### Estrutura Relacional

```
certifications
      │
      └── domains
              │
              └── questions
                     │
                     └── question_options
```

### Tabelas Adicionais

```
question_sets        # Conjuntos de questões
exam_attempts        # Tentativas de exame
exam_attempt_answers # Respostas das tentativas
```

### Características

- UUID para identificadores
- Foreign keys para relacionamentos
- Constraints para integridade
- Índices para performance
- Timestamps para auditoria
- RLS (Row Level Security) para segurança
- Policies para controle de acesso

## Autenticação

### Implementação

- **Supabase Auth**: Serviço de autenticação
- **Google OAuth**: Provedor de identidade
- **Session Management**: Gerenciamento de sessão

### Fluxo

```
Usuário clica "Entrar com Google"
   ↓
Supabase Auth inicia OAuth
   ↓
Google autentica
   ↓
Supabase cria sessão
   ↓
Frontend escuta mudanças
   ↓
UI atualizada
```

### Segurança

- RLS implementado no banco
- Apenas usuário vê seus próprios dados
- Nunca expor SERVICE_ROLE_KEY no frontend

## Dashboard

### Fonte de Dados

Apenas resultados de **modo simulado** alimentam o dashboard.

### Métricas

- Resumo geral (simulados, média, melhor, último)
- Desempenho por certificação
- Desempenho por domínio
- Histórico completo

## Responsabilidades dos Módulos

### UI Components
- Renderizar interface
- Capturar interações do usuário
- Comunicar eventos para services
- Atualizar estado visual

### Services
- Implementar lógica de negócio
- Coordenar repositories
- Validar regras
- Transformar dados

### Repositories
- Acessar Supabase
- Executar queries
- Normalizar dados
- Retornar modelos internos

### Utils
- Funções puras
- Validação (jsonValidator.js)
- Sanitização
- Formatação

### Quiz Engine
- Gerenciar prova
- Controlar estado
- Calcular resultados
- Ser agnóstico à fonte

### Auth
- Gerenciar sessão
- Login/logout
- Escutar mudanças
- Proteger rotas

### Dashboard
- Calcular métricas
- Agregar dados
- Gerar insights

## Design System

### Identidade Visual

- **Dark Theme**: Base escura profissional
- **Electric Accents**: Acentos elétricos de alto contraste
- **Claymorphism**: Estilo moderno com profundidade
- **AWS-inspired**: Cores e elementos inspirados na AWS

### Layout

- **Mobile First**: Projetado para mobile primeiro
- **Bootstrap Grid System**: Sistema de layout do Bootstrap
- **Flexbox**: Organização interna de componentes
- **No CSS Grid**: CSS Grid proibido
- **No @media**: Media queries proibidas (usar Bootstrap responsive classes)

### Responsividade

Breakpoints Bootstrap:
- Mobile: ≤ 575px
- Small: ≥ 576px
- Medium: ≥ 768px
- Large: ≥ 992px
- Extra Large: ≥ 1200px
- Extra Extra Large: ≥ 1400px

## Segurança

### JSON

- Sanitização de conteúdo do usuário
- Nunca usar innerHTML inseguro
- Validação robusta de estrutura
- Validação de tipos e coerência
- Prevenção de XSS através de sanitização
- Validação de IDs de alternativas
- Verificação de respostas corretas existentes

### Supabase

- RLS implementado
- Apenas anon key no frontend
- Nunca expor service role key
- Validação no backend

### Autenticação

- Sessão gerenciada pelo Supabase
- Tokens válidos
- Refresh automático

## Performance

- Lazy loading de componentes
- Otimização de assets
- Cache estratégico
- Queries otimizadas no Supabase

## Acessibilidade

- Labels em todos os inputs
- Foco visível
- Navegação por teclado
- Alto contraste
- ARIA attributes
- Feedback textual
- prefers-reduced-motion respeitado

## Evolução Futura

A arquitetura permite extensões futuras como:

- Fórum de discussão
- Comentários em questões
- Ranking global
- Gamificação avançada
- Editor de questões
- Geração por IA
- Administração web

## Decisões Arquiteturais

1. **JavaScript Vanilla**: Simplicidade, performance, sem build complexo
2. **Bootstrap**: Componentes prontos, responsividade, consistência
3. **Supabase**: Backend completo, autenticação, banco de dados
4. **Modularidade**: Separação clara de responsabilidades
5. **Quiz Engine Independente**: Permite múltiplas fontes de questões
6. **Dark Theme**: Identidade visual moderna e profissional
7. **Mobile First**: Maioria dos usuários em mobile
8. **Claymorphism**: Estilo diferenciado e moderno
