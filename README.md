# AWS Certification Simulator

Plataforma de estudos para certificações AWS com simulados interativos.

## Visão Geral

O AWS Certification Simulator é uma aplicação web que permite estudar para certificações AWS através de dois modos:

- **Upload JSON**: Carregue seus próprios pacotes de questões
- **Banco Supabase**: Acesse um banco controlado de questões oficiais

## Funcionalidades

- ✅ Upload e validação de JSON com questões
- ✅ Modo treino com correção imediata
- ✅ Modo simulado com cronômetro
- ✅ Banco de questões no Supabase
- ✅ Certificações AWS oficiais
- ✅ Estudo por domínio
- ✅ Autenticação com Google
- ✅ Dashboard de desempenho
- ✅ Design moderno com Claymorphism
- ✅ Totalmente responsivo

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

1. Clone o repositório
2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite `.env` com suas credenciais do Supabase.

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

5. Build para produção:
```bash
npm run build
```

## Formato JSON

O aplicativo aceita arquivos JSON com o seguinte formato:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "nomeSimulado": "AWS Certified AI Practitioner (AIF-C01)",
  "descricao": "Descrição do simulado.",
  "tags": ["AWS", "AI Practitioner", "AIF-C01"],
  "questoes": [
    {
      "id": 1,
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
      "explicacao": "Explicação da resposta."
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

A aplicação é totalmente responsiva e segue o princípio mobile-first:

- Mobile: ≤ 575px
- Tablet: ≥ 768px
- Desktop: ≥ 992px
- Large Desktop: ≥ 1200px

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

O projeto está sendo implementado em fases. Consulte [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) para o progresso atual.

## Licença

Este projeto é para fins educacionais.

## Suporte

Para questões ou problemas, consulte a documentação ou abra uma issue.
