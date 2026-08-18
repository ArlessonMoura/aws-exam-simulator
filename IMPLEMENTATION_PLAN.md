# Implementation Plan

## FASE 0 — Bootstrap do projeto

**Objetivo**
Inicializar o projeto Vite, configurar dependências e estrutura base.

**Dependências**
- Node.js, npm
- Vite
- Bootstrap 5
- Bootstrap Icons
- Supabase JS Client

**Arquivos envolvidos**
- package.json
- vite.config.js
- .env.example
- src/
- src/js/
- src/css/
- src/assets/
- docs/
- IMPLEMENTATION_PLAN.md
- IMPLEMENTATION_STATUS.md
- ARCHITECTURE.md
- README.md

**Implementação**
1. Inicializar projeto Vite com template vanilla
2. Instalar Bootstrap e Bootstrap Icons
3. Instalar @supabase/supabase-js
4. Criar estrutura de diretórios modular
5. Criar arquivos de documentação
6. Criar .env.example com variáveis do Supabase
7. Criar README inicial

**Critérios de conclusão**
- [x] Projeto Vite inicializado
- [x] Dependências instaladas
- [x] Estrutura de diretórios criada
- [x] Documentação inicial criada
- [x] Build executando sem erros

**Testes**
- npm install
- npm run build

---

## FASE 1 — Estrutura visual base

**Objetivo**
Criar estrutura HTML base com Bootstrap e estilos iniciais dark theme.

**Dependências**
- FASE 0

**Arquivos envolvidos**
- index.html
- src/css/main.css
- src/js/app.js

**Implementação**
1. Configurar index.html com Bootstrap CDN
2. Criar estrutura de navegação
3. Implementar dark theme base
4. Criar estilos CSS básicos
5. Configurar Bootstrap Offcanvas
6. Implementar estrutura responsiva mobile-first

**Critérios de conclusão**
- [ ] HTML estruturado com Bootstrap
- [ ] Dark theme funcionando
- [ ] Offcanvas implementado
- [ ] Responsividade Bootstrap (mobile-first)
- [ ] Sem CSS Grid ou @media

**Testes**
- Responsividade mobile/tablet/desktop
- Offcanvas abrindo/fechando
- Dark theme aplicado

---

## FASE 2 — Modelo JSON e upload

**Objetivo**
Implementar validação de JSON e interface de upload.

**Dependências**
- FASE 1

**Arquivos envolvidos**
- src/js/utils/jsonValidator.js
- src/js/ui/jsonUpload.js
- docs/JSON_FORMAT.md

**Implementação**
1. Criar validador de JSON robusto
2. Implementar interface de upload
3. Mostrar modelo JSON ao usuário
4. Validar estrutura do JSON
5. Validar campos obrigatórios
6. Validar coerência das questões
7. Mostrar erros específicos

**Critérios de conclusão**
- [ ] Upload de JSON funcionando
- [ ] Validação robusta implementada
- [ ] Modelo JSON visível na interface
- [ ] Erros específicos sendo mostrados
- [ ] Documentação JSON_FORMAT.md criada

**Testes**
- JSON válido
- JSON inválido
- Campo ausente
- Resposta inexistente
- Tipo inválido
- Pacote com poucas questões

---

## FASE 3 — Quiz Engine

**Objetivo**
Criar motor de prova independente da fonte de questões.

**Dependências**
- FASE 2

**Arquivos envolvidos**
- src/js/quiz/quizEngine.js
- src/js/quiz/quizModel.js

**Implementação**
1. Criar modelo interno de questão
2. Implementar Quiz Engine
3. Gerenciar estado da prova
4. Gerenciar progresso
5. Calcular resultados
6. Suportar modos treino e simulado

**Critérios de conclusão**
- [ ] Quiz Engine independente da fonte
- [ ] Modelo interno consistente
- [ ] Estado gerenciado corretamente
- [ ] Progresso calculado
- [ ] Resultados calculados

**Testes**
- Engine com questões JSON
- Engine com questões Supabase
- Cálculo de progresso
- Cálculo de resultado

---

## FASE 4 — Modo treino

**Objetivo**
Implementar modo de treino com correção imediata.

**Dependências**
- FASE 3

**Arquivos envolvidos**
- src/js/quiz/trainingMode.js
- src/js/ui/trainingUI.js

**Implementação**
1. Implementar fluxo de treino
2. Mostrar correção imediata
3. Mostrar explicação
4. Suportar questões únicas (radio)
5. Suportar questões múltiplas (checkbox)
6. Navegação entre questões

**Critérios de conclusão**
- [ ] Modo treino funcionando
- [ ] Correção imediata mostrada
- [ ] Explicação exibida
- [ ] Radio funcionando para únicas
- [ ] Checkbox funcionando para múltiplas
- [ ] Navegação流畅

**Testes**
- Questão única correta
- Questão única incorreta
- Questão múltipla correta
- Questão múltipla incorreta
- Navegação próxima/anterior

---

## FASE 5 — Modo simulado

**Objetivo**
Implementar modo simulado com cronômetro e entrega.

**Dependências**
- FASE 4

**Arquivos envolvidos**
- src/js/quiz/examMode.js
- src/js/ui/examUI.js
- src/js/utils/timer.js

**Implementação**
1. Implementar fluxo de simulado
2. Implementar cronômetro regressivo
3. Não mostrar correção durante prova
4. Implementar painel de navegação
5. Implementar marcação para revisão
6. Implementar confirmação de entrega
7. Corrigir após entrega

**Critérios de conclusão**
- [ ] Modo simulado funcionando
- [ ] Cronômetro regressivo
- [ ] Sem correção durante prova
- [ ] Painel de navegação
- [ ] Marcação para revisão
- [ ] Confirmação de entrega
- [ ] Correção após entrega

**Testes**
- Timer funcionando
- Timer finalizando automaticamente
- Navegação流畅
- Marcação para revisão
- Entrega com questões pendentes
- Entrega normal
- Correção após entrega

---

## FASE 6 — Configuração de certificações

**Objetivo**
Criar configuração centralizada de certificações AWS.

**Dependências**
- FASE 5

**Arquivos envolvidos**
- src/js/data/certifications.js
- src/js/config/certificationConfig.js

**Implementação**
1. Criar configuração de certificações
2. Definir quantidade de questões por exame
3. Definir tempo por exame
4. Definir domínios por certificação
5. Centralizar informações oficiais AWS

**Critérios de conclusão**
- [x] Configuração centralizada
- [x] Certificações definidas
- [x] Quantidades configuradas
- [x] Tempos configurados
- [x] Domínios definidos

**Testes**
- Leitura de configuração
- Obtenção de quantidade
- Obtenção de tempo
- Obtenção de domínios

---

## FASE 7 — Supabase schema

**Objetivo**
Projetar e documentar schema do banco de dados.

**Dependências**
- FASE 6

**Arquivos envolvidos**
- docs/SUPABASE_SETUP.md
- supabase/migrations/

**Implementação**
1. Projetar modelo relacional
2. Criar tabela certifications
3. Criar tabela domains
4. Criar tabela questions
5. Criar tabela question_options
6. Criar tabela exam_attempts
7. Criar tabela exam_attempt_answers
8. Implementar RLS
9. Criar migrations

**Critérios de conclusão**
- [x] Schema relacional projetado
- [x] Tabelas criadas (via migrations)
- [x] RLS implementado
- [x] Migrations criadas
- [x] Documentação SUPABASE_SETUP.md

**Testes**
- Schema válido
- RLS funcionando
- Migrations aplicando

---

## FASE 8 — Supabase repositories

**Objetivo**
Implementar repositórios para acesso ao Supabase.

**Dependências**
- FASE 7

**Arquivos envolvidos**
- src/js/repositories/supabaseClient.js
- src/js/repositories/certificationRepository.js
- src/js/repositories/questionRepository.js
- src/js/repositories/examRepository.js

**Implementação**
1. Configurar cliente Supabase
2. Implementar repository de certificações
3. Implementar repository de questões
4. Implementar repository de exames
5. Normalizar dados para Quiz Model

**Critérios de conclusão**
- [x] Cliente Supabase configurado
- [x] Repository de certificações
- [x] Repository de questões
- [x] Repository de exames
- [x] Normalização funcionando

**Testes**
- Conexão com Supabase
- Busca de certificações
- Busca de questões
- Busca por domínio
- Busca aleatória

---

## FASE 9 — Fluxo Supabase

**Objetivo**
Implementar fluxo completo de estudo via Supabase.

**Dependências**
- FASE 8

**Arquivos envolvidos**
- src/js/ui/supabaseFlow.js
- src/js/ui/certificationSelection.js
- src/js/ui/domainSelection.js

**Implementação**
1. Implementar seleção de certificação
2. Mostrar cards de certificações
3. Implementar seleção de domínio
4. Implementar questões aleatórias
5. Validar quantidade de questões
6. Integrar com Quiz Engine

**Critérios de conclusão**
- [x] Seleção de certificação funcionando
- [x] Cards de certificações
- [x] Seleção por domínio
- [x] Questões aleatórias
- [x] Validação de quantidade
- [x] Integração com Quiz Engine

**Testes**
- Seleção de certificação
- Seleção de domínio específico
- Questões aleatórias
- Validação quantidade insuficiente
- Integração treino
- Integração simulado

---

## FASE 10 — Autenticação Google

**Objetivo**
Implementar autenticação via Google OAuth com Supabase.

**Dependências**
- FASE 9

**Arquivos envolvidos**
- src/js/auth/authService.js
- src/js/ui/authUI.js

**Implementação**
1. Configurar Google OAuth no Supabase
2. Implementar login com Google
3. Implementar logout
4. Escutar mudanças de sessão
5. Atualizar UI baseado em sessão
6. Integrar com Offcanvas

**Critérios de conclusão**
- [x] Google OAuth configurado
- [x] Login funcionando
- [x] Logout funcionando
- [x] Sessão sendo escutada
- [x] UI atualizada
- [x] Offcanvas integrado

**Testes**
- Login com Google
- Logout
- Sessão persistindo
- UI atualizada
- Offcanvas refletindo estado

---

## FASE 11 — Persistência de resultados

**Objetivo**
Salvar resultados de simulados no Supabase.

**Dependências**
- FASE 10

**Arquivos envolvidos**
- src/js/repositories/resultRepository.js

**Implementação**
1. Implementar salvamento de resultados
2. Salvar apenas simulados (não treino)
3. Salvar desempenho por domínio
4. Validar usuário autenticado
5. Implementar RLS adequado

**Critérios de conclusão**
- [x] Resultados sendo salvos
- [x] Apenas simulados
- [x] Desempenho por domínio
- [x] Validação de autenticação
- [x] RLS funcionando

**Testes**
- Salvamento de resultado
- Não salvar treino
- RLS impedindo acesso cruzado
- Busca de resultados próprios

---

## FASE 12 — Dashboard

**Objetivo**
Implementar dashboard de desempenho do usuário.

**Dependências**
- FASE 11

**Arquivos envolvidos**
- src/js/dashboard/dashboardService.js
- src/js/ui/dashboardUI.js

**Implementação**
1. Implementar resumo geral
2. Implementar desempenho por certificação
3. Implementar desempenho por domínio
4. Implementar histórico
5. Calcular médias
6. Mostrar melhor resultado

**Critérios de conclusão**
- [x] Resumo geral funcionando
- [x] Desempenho por certificação
- [x] Desempenho por domínio
- [x] Histórico
- [x] Médias calculadas
- [x] Melhor resultado

**Testes**
- Primeiro resultado
- Múltiplos resultados
- Cálculo de média
- Melhor resultado
- Histórico completo

---

## FASE 13 — Offcanvas e recursos AWS

**Objetivo**
Implementar Offcanvas completo com recursos AWS.

**Dependências**
- FASE 12

**Arquivos envolvidos**
- src/js/config/awsResources.js
- src/js/ui/offcanvas.js

**Implementação**
1. Centralizar links de recursos AWS
2. Implementar perfil no Offcanvas
3. Implementar links de recursos
4. Integrar com autenticação
5. Integrar com dashboard

**Critérios de conclusão**
- [x] Offcanvas funcionando
- [x] Links centralizados
- [x] Profile integrado
- [x] Dashboard link
- [x] Recursos AWS

**Testes**
- Offcanvas abrindo
- Profile mostrando
- Links funcionando
- Redirecionamento para dashboard

---

## FASE 14 — Claymorphism e animações

**Objetivo**
Implementar design claymorphism com microinterações.

**Dependências**
- FASE 13

**Arquivos envolvidos**
- src/css/claymorphism.css
- src/css/animations.css

**Implementação**
1. Implementar estilos claymorphism
2. Criar cards arredondados
3. Implementar sombras suaves
4. Adicionar microinterações
5. Animar transições
6. Respeitar prefers-reduced-motion

**Critérios de conclusão**
- [x] Claymorphism implementado
- [x] Cards arredondados
- [x] Sombras suaves
- [x] Microinterações
- [x] Animações
- [x] Reduced motion respeitado

**Testes**
- Visual claymorphism
- Animações funcionando
- Reduced motion desativando animações

---

## FASE 15 — Responsividade e acessibilidade

**Objetivo**
Garantir responsividade completa e acessibilidade.

**Dependências**
- FASE 14

**Arquivos envolvidos**
- Todos os componentes

**Implementação**
1. Verificar responsividade em todos os breakpoints
2. Garantir mobile-first
3. Implementar labels
4. Garantir foco
5. Garantir navegação por teclado
6. Implementar ARIA
7. Garantir contraste

**Critérios de conclusão**
- [x] Responsividade mobile
- [x] Responsividade tablet
- [x] Responsividade desktop
- [x] Labels implementados
- [x] Foco visível
- [x] Teclado funcionando
- [x] ARIA implementado
- [x] Contraste adequado
- [x] Sem CSS Grid
- [x] Sem @media

**Testes**
- Mobile funcionando
- Tablet funcionando
- Desktop funcionando
- Navegação por teclado
- Leitor de tela
- Contraste

---

## FASE 16 — Testes

**Objetivo**
Executar testes completos de todas as funcionalidades.

**Dependências**
- FASE 15

**Arquivos envolvidos**
- Todos os componentes

**Implementação**
1. Testar JSON válido/inválido
2. Testar modo treino
3. Testar modo simulado
4. Testar Supabase
5. Testar autenticação
6. Testar dashboard
7. Testar responsividade
8. Testar acessibilidade

**Critérios de conclusão**
- [x] Todos os testes de JSON passando
- [x] Todos os testes de treino passando
- [x] Todos os testes de simulado passando
- [x] Todos os testes de Supabase passando
- [x] Todos os testes de auth passando
- [x] Todos os testes de dashboard passando
- [x] Todos os testes de responsividade passando
- [x] Todos os testes de acessibilidade passando

**Testes**
- Testes manuais completos
- Validação de build

---

## FASE 17 — Documentação e QA final

**Objetivo**
Finalizar documentação e realizar QA final.

**Dependências**
- FASE 16

**Arquivos envolvidos**
- README.md
- docs/
- IMPLEMENTATION_STATUS.md
- ARCHITECTURE.md

**Implementação**
1. Atualizar README completo
2. Revisar documentação
3. Atualizar ARCHITECTURE.md
4. Atualizar IMPLEMENTATION_STATUS.md
5. Realizar QA final
6. Validar build final

**Critérios de conclusão**
- [x] README completo
- [x] Documentação revisada
- [x] ARCHITECTURE.md atualizado
- [x] IMPLEMENTATION_STATUS.md atualizado
- [x] QA final aprovado
- [x] Build validado

**Testes**
- npm run build
- Teste final end-to-end
