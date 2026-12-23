# JSON Format Documentation

## Overview

O JSON é o formato de pacote usado pela conta administradora master para inserir questões no Supabase e pelo importador local `npm run import:questions`. A interface do estudante não aceita mais upload de JSON. Este documento descreve o formato suportado, validação e exemplos.

## Estrutura do pacote JSON

Este é um exemplo de pacote aceito pelo aplicativo. Ele é um documento JSON de dados, não um arquivo JSON Schema; não é necessário incluir um campo `$schema`.

```json
{
  "nomeSimulado": "AWS Certified Developer – Associate (DVA-C02)",
  "descricao": "Pacote de questões para estudo.",
  "tags": ["AWS", "DVA-C02"],
  "questoes": [
    {
      "id": 1,
      "dominio": "development",
      "enunciado": "Qual serviço executa código sem provisionar servidores?",
      "tipo": "unica",
      "alternativas": [
        { "id": "a", "texto": "Amazon EC2" },
        { "id": "b", "texto": "AWS Lambda" }
      ],
      "respostasCorretas": ["b"],
      "explicacao": "a: incorreta, pois o Amazon EC2 exige que a capacidade computacional seja provisionada e gerenciada. b: correta, pois o AWS Lambda executa código sem provisionar servidores."
    }
  ]
}
```

## Campos Obrigatórios

### Nível do Simulado

- `nomeSimulado`: Nome do simulado (string)
- `descricao`: Descrição do simulado (string)
- `tags`: Array de tags para categorização (array de strings)
- `questoes`: Array de questões (array de objetos)

### Nível da Questão

- `id`: Identificador único da questão (número ou string)
- `dominio`: slug em letras minúsculas que precisa existir na certificação selecionada, como `development`, `security`, `deployment` ou `troubleshooting`. O painel master exige esse campo em cada questão e valida os slugs contra os domínios do Supabase. No importador local, o domínio pode ser informado no arquivo ou herdado da pasta do pacote.
- `enunciado`: Texto da questão (string)
- `tipo`: Tipo de questão - `"unica"` ou `"multipla"` (string)
- `alternativas`: Array de alternativas (array de objetos)
- `respostasCorretas`: Array com IDs das alternativas corretas (array de strings)
- `explicacao`: Justificativas em texto (string), explicando objetivamente por que cada alternativa correta está correta e por que cada alternativa incorreta está errada. Identifique cada opção pelo ID e relacione a justificativa ao enunciado; não deixe alternativas sem explicação.

### Nível da Alternativa

- `id`: Identificador único da alternativa (string, tipicamente "a", "b", "c", "d")
- `texto`: Texto da alternativa (string)

## Tipos de Questão

### Questão Única (`unica`)

Questões onde apenas uma alternativa está correta. O usuário deve selecionar exatamente uma opção.

```json
{
  "id": 1,
  "dominio": "development",
  "enunciado": "Qual serviço AWS é usado para armazenamento de objetos?",
  "tipo": "unica",
  "alternativas": [
    {"id": "a", "texto": "Amazon EC2"},
    {"id": "b", "texto": "Amazon S3"},
    {"id": "c", "texto": "Amazon RDS"},
    {"id": "d", "texto": "Amazon VPC"}
  ],
  "respostasCorretas": ["b"],
  "explicacao": "a: incorreta, pois o Amazon EC2 fornece capacidade computacional, não armazenamento de objetos. b: correta, pois o Amazon S3 armazena objetos em buckets. c: incorreta, pois o Amazon RDS é um serviço de banco de dados relacional. d: incorreta, pois o Amazon VPC fornece redes virtuais isoladas."
}
```

### Domínios oficiais por questão

Um pacote pode conter questões de vários domínios. Nesse caso, informe `dominio` individualmente em cada questão; não mova o pacote inteiro para uma pasta de um domínio.

Para pacotes `DVA-C02`, os slugs aceitos pelo seed são:

- `development` — Development with AWS Services (32%)
- `security` — Security (26%)
- `deployment` — Deployment (24%)
- `troubleshooting` — Troubleshooting and Optimization (18%)

Exemplo:

```json
{
  "id": 12,
  "dominio": "security",
  "enunciado": "Qual política concede somente as permissões necessárias?",
  "tipo": "unica",
  "alternativas": [
    { "id": "a", "texto": "..." },
    { "id": "b", "texto": "..." }
  ],
  "respostasCorretas": ["a"],
  "explicacao": "..."
}
```

### Questão Múltipla (`multipla`)

Questões onde múltiplas alternativas podem estar corretas. O usuário deve selecionar todas as opções corretas.

```json
{
  "id": 2,
  "dominio": "ai-services",
  "enunciado": "Quais serviços AWS são serverless? (Selecione todas as corretas)",
  "tipo": "multipla",
  "alternativas": [
    {"id": "a", "texto": "AWS Lambda"},
    {"id": "b", "texto": "Amazon EC2"},
    {"id": "c", "texto": "Amazon DynamoDB"},
    {"id": "d", "texto": "Amazon API Gateway"}
  ],
  "respostasCorretas": ["a", "c", "d"],
  "explicacao": "a: correta, pois o AWS Lambda executa código sem que o usuário gerencie servidores. b: incorreta, pois o Amazon EC2 exige provisionamento e gerenciamento de instâncias. c: correta, pois o Amazon DynamoDB é um banco NoSQL gerenciado. d: correta, pois o Amazon API Gateway oferece uma camada gerenciada para APIs. As opções corretas atendem ao enunciado por motivos distintos."
}
```

## Formato de Alternativas

As alternativas devem ser **obrigatoriamente** um array de objetos:

```json
"alternativas": [
  {
    "id": "a",
    "texto": "Alternativa A"
  },
  {
    "id": "b",
    "texto": "Alternativa B"
  }
]
```

**NÃO** transformar em objeto:

```json
// ❌ INCORRETO
"alternativas": {
  "a": "Alternativa A",
  "b": "Alternativa B"
}
```

## IDs de Alternativas

Os IDs das alternativas devem ser strings únicas dentro da questão. Os IDs mais comuns são letras minúsculas:

- `"a"`, `"b"`, `"c"`, `"d"` para questões de 4 alternativas
- `"a"`, `"b"`, `"c"`, `"d"`, `"e"` para questões de 5 alternativas

## Respostas Corretas

`respostasCorretas` deve ser um array contendo os IDs das alternativas corretas:

```json
// Questão única
"respostasCorretas": ["b"]

// Questão múltipla
"respostasCorretas": ["a", "c", "d"]
```

O campo `explicacao` deve justificar **todas** as alternativas, não apenas resumir o gabarito: explique por que cada resposta correta atende ao enunciado e por que cada resposta incorreta não atende. Em questões de múltipla escolha, faça isso individualmente para cada opção, usando seu ID.

## Exemplo Completo

```json
{
  "nomeSimulado": "AWS Certified Cloud Practitioner (CLF-C02)",
  "descricao": "Simulado para preparação da certificação AWS Certified Cloud Practitioner",
  "tags": [
    "AWS",
    "Cloud Practitioner",
    "CLF-C02",
    "Fundamentos"
  ],
  "questoes": [
    {
      "id": 1,
      "dominio": "cloud-concepts",
      "enunciado": "Qual modelo de responsabilidade compartilhada descreve a responsabilidade da AWS pela segurança 'do' cloud?",
      "tipo": "unica",
      "alternativas": [
        {
          "id": "a",
          "texto": "Responsabilidade pelo gerenciamento do sistema operacional"
        },
        {
          "id": "b",
          "texto": "Responsabilidade pela segurança física dos data centers"
        },
        {
          "id": "c",
          "texto": "Responsabilidade pela configuração de firewalls"
        },
        {
          "id": "d",
          "texto": "Responsabilidade pelo gerenciamento de dados"
        }
      ],
      "respostasCorretas": [
        "b"
      ],
      "explicacao": "A AWS é responsável pela segurança 'do' cloud, que inclui segurança física, infraestrutura de rede e software que executa os serviços. Os clientes são responsáveis pela segurança 'no' cloud."
    },
    {
      "id": 2,
      "dominio": "technology",
      "enunciado": "Quais dos seguintes são serviços de computação da AWS? (Selecione duas)",
      "tipo": "multipla",
      "alternativas": [
        {
          "id": "a",
          "texto": "Amazon EC2"
        },
        {
          "id": "b",
          "texto": "Amazon S3"
        },
        {
          "id": "c",
          "texto": "AWS Lambda"
        },
        {
          "id": "d",
          "texto": "Amazon RDS"
        }
      ],
      "respostasCorretas": [
        "a",
        "c"
      ],
      "explicacao": "Amazon EC2 e AWS Lambda são serviços de computação. Amazon S3 é armazenamento de objetos e Amazon RDS é banco de dados relacional."
    }
  ]
}
```

## Validação

O painel administrativo valida o JSON antes do envio:

### Validações Realizadas

1. **Extensão do arquivo**: Deve ser `.json`
2. **JSON válido**: O arquivo deve ser um JSON válido
3. **Estrutura**: Deve seguir o schema definido
4. **Campos obrigatórios**: Todos os campos obrigatórios devem estar presentes
5. **Tipos de dados**: Os campos devem ter os tipos corretos
6. **Tipo de questão**: `tipo` deve ser `"unica"` ou `"multipla"`
7. **Alternativas**: Deve haver pelo menos 2 alternativas
8. **Respostas corretas**: Os IDs em `respostasCorretas` devem existir em `alternativas`
9. **Coerência**: A questão deve ser coerente (respostas possíveis, etc.)

### Exemplos de Erros

```
❌ Erro: Campo obrigatório 'nomeSimulado' ausente.
❌ Erro: Questão 3: Tipo 'xyz' não é válido. Use 'unica' ou 'multipla'.
❌ Erro: Questão 5: A resposta correta 'e' não existe nas alternativas.
❌ Erro: Questão 7: Deve haver pelo menos 2 alternativas.
❌ Erro: Questão 12: Campo 'enunciado' ausente.
```

## Como Criar Pacotes Autorais

### Passo 1: Estrutura Básica

Comece com a estrutura básica:

```json
{
  "nomeSimulado": "Nome do Seu Simulado",
  "descricao": "Descrição do simulado",
  "tags": ["tag1", "tag2"],
  "questoes": []
}
```

### Passo 2: Adicione Questões

Adicione questões seguindo o formato:

```json
"questoes": [
  {
    "id": 1,
    "dominio": "development",
    "enunciado": "Sua pergunta aqui",
    "tipo": "unica",
    "alternativas": [
      {"id": "a", "texto": "Alternativa A"},
      {"id": "b", "texto": "Alternativa B"},
      {"id": "c", "texto": "Alternativa C"},
      {"id": "d", "texto": "Alternativa D"}
    ],
    "respostasCorretas": ["b"],
    "explicacao": "Explicação detalhada"
  }
]
```

### Passo 3: Valide

Use um validador de JSON para verificar a sintaxe do arquivo:
- [JSONLint](https://jsonlint.com/)
- [JSON Validator](https://jsonvalidator.net/)

### Passo 4: Valide e importe

No painel administrativo master, selecione a certificação, escolha o arquivo e clique em **Validar e mostrar prévia**. Confirme a quantidade e os avisos antes de clicar em **Enviar para o banco**. O arquivo pode conter até 250 questões e ter no máximo 1 MB. A mesma conta também pode usar o botão **Copiar prompt + modelo** para obter a estrutura junto com instruções para gerar questões autorais com uma IA.

## Melhores Práticas

1. **IDs sequenciais**: Use IDs sequenciais para as questões (1, 2, 3...)
2. **Explicações detalhadas**: Forneça explicações que ajudem no aprendizado
3. **Tags relevantes**: Use tags que ajudem na organização
4. **Descrição clara**: A descrição deve explicar o propósito do simulado
5. **Alternativas balanceadas**: Evite alternativas óbvias
6. **Revisão**: Revise o conteúdo para evitar erros

## Limitações

- A certificação é escolhida no painel master, não no JSON
- Cada questão importada pelo painel precisa conter um `dominio` válido para a certificação escolhida
- O sistema não infere certificação ou domínio no painel
- Reimportar o mesmo arquivo com o mesmo nome atualiza as questões existentes pela chave de origem

## Suporte

Para dúvidas sobre o formato JSON ou problemas de validação, consulte a documentação geral do projeto.