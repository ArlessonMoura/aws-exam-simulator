# Implementation Status

## Current Phase

**Fluxos de estudo implementados e banco de questões povoado. A importação das 805 questões DVA-C02 foi confirmada diretamente no Supabase; o desempenho por domínio agora é calculado e persistido. Falta validar OAuth Google e persistência de uma tentativa ponta a ponta.**

O fluxo iniciado pelo upload JSON está funcionando para treino e simulado. A retomada corrigiu bloqueios de integração e adicionou testes automatizados. O Supabase confirmou 805 questões DVA-C02 ativas: 202 Development, 231 Security, 199 Deployment e 173 Troubleshooting. A interface já lê certificações do Supabase. Uma questão múltipla era sinalizada falsamente como sem gabarito porque o Supabase retornou a relação singular como objeto, não array; o normalizador foi corrigido e o teste de regressão passou. A coluna `exam_attempts.domain_performance` foi criada no Supabase e o simulado agora envia a análise agregada por domínio ao finalizar.

## Estado verificado

- **Bootstrap e interface base:** projeto Vite, página inicial e estrutura visual estão presentes.
- **Upload JSON:** seleção, leitura, sanitização e validação do pacote estão implementadas.
- **Quiz, treino e simulado:** classes de domínio e interfaces existem; treino e simulado usam o mesmo `QuizEngine`.
- **Resultado:** ao terminar um fluxo de treino ou entregar um simulado, a interface apresenta acertos, erros, questões sem resposta e percentual.
- **Revisão:** a tela de resultado mostra, por questão, a resposta do usuário, a resposta correta e a explicação.
- **Navegação do simulado:** painel acessível permite pular para qualquer questão e exibe estados atual/respondida/marcada.
- **Layout:** treino, simulado e resultados foram verificados em viewports de 320, 360, 768 e 1366 px sem overflow horizontal.
- **Testes automatizados:** `npm test` executa os testes do motor e do fluxo de entrega. Execute também `npm run build` antes de considerar uma alteração validada.
- **Supabase:** seleção de certificação/domínio e início de treino/simulado implementados; a interface carregou dados do projeto real. O normalizador agora aceita relações de gabarito no formato objeto ou array. O login Google, salvamento de resultados/respostas, desempenho por domínio e dashboard estão conectados ao fluxo; o OAuth e a persistência real de uma tentativa ainda precisam de validação ponta a ponta.
- **Importação JSON:** `npm run import:questions` valida pacotes no formato do projeto e oferece prévia antes de gravar; a gravação local usa chave privilegiada somente no processo Node. O usuário confirmou a importação das 805 questões DVA-C02. A migration `20240101000002_add_question_source_key.sql` habilita reimportação sem duplicar questões; a migration 0004 concede os privilégios necessários ao `service_role`.

## Correções desta retomada

- Importado `QuizEngine` nas interfaces de treino e simulado, que o utilizavam sem import.
- A navegação e os controles do quiz são direcionados pelo modo atualmente ativo, evitando chamar uma instância antiga de treino quando um simulado é iniciado (ou vice-versa).
- O botão de marcar para revisão agora usa a instância de simulado ativa.
- O botão de entrega é exibido pelo controle de visibilidade do Bootstrap.
- A navegação “Próxima” do simulado é habilitada para permitir pular questões.
- A marcação para revisão pode ser ativada e removida na interface.
- O painel de navegação por questão atualiza os estados e permite saltar entre questões.
- Questões cuja seleção foi removida voltam a contar como não respondidas.
- A entrega manual permite questões pendentes, apresenta confirmação e registra as pendências no resultado.
- A expiração do cronômetro finaliza o simulado uma única vez, inclusive se houver questões pendentes.
- O normalizador de questões múltiplas aceita `question_alternatives` como objeto singular ou array, conforme a cardinalidade retornada pelo Supabase.
- O desempenho de cada simulado é agrupado por domínio e salvo em `exam_attempts.domain_performance` junto com a atualização final da tentativa.

## Próximas ações

1. Configurar o provedor Google e os URLs de redirecionamento no Supabase e no Google Cloud.
2. Fazer um login real e verificar que o usuário autenticado aparece no menu Conta.
3. Iniciar e entregar um simulado pelo banco de questões; confirmar a gravação da tentativa, respostas, desempenho por domínio e exibição no histórico/dashboard.

## Dependências de configuração externa

- O fluxo Supabase requer `.env` local com valores reais, migrations aplicadas e questões cadastradas. A tela do Banco de Questões já confirmou conectividade e carregamento das certificações.
- O login Google requer configurar o provedor OAuth no Supabase e os URLs de redirecionamento.
- O login não é exigido para estudar; apenas simulados originados do banco podem gravar tentativas para usuário autenticado. O fluxo de upload JSON permanece local.
- A importação das 805 questões DVA-C02 foi confirmada pelo usuário e validada por consulta direta no Supabase. A autenticação Google e persistência ponta a ponta ainda precisam de validação.

## Pendências conhecidas para a retomada

- Não há fluxo Playwright automatizado: a gravação não pôde ser delegada ao agente de navegador disponível na integração. Foi criado um plano repetível de validação com testes, build e smoke test HTTP; a interação real no navegador e a autenticação Google ainda precisam ser verificadas.
- O `IMPLEMENTATION_PLAN.md` contém critérios de fase sem validação automatizada; use este status e o comportamento observado no código, não as antigas declarações de conclusão do documento.

## Ambiente e configuração

- Stack: HTML, CSS, JavaScript nativo, Bootstrap, Vite e Supabase JS.
- Para uma instalação nova, `supabase/migrations/20261223000000_aws_exam_simulator_setup.sql` é o setup SQL único. As camadas incrementais de desenvolvimento ficam na pasta local ignorada `supabase/migrations-local/`.
- Para o modo JSON, o Supabase não é necessário.
- Para usar Supabase, configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em `.env`, seguindo `.env.example` e `docs/SUPABASE_SETUP.md`.
- Nunca coloque a chave `service_role` ou outra chave secreta no frontend.
