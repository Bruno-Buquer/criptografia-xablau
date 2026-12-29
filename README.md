# Xablau Encode

Uma ferramenta experimental que transforma mensagens em sequências de palavras do vocabulário Xablau. O projeto funciona inteiramente no navegador e não depende de servidor ou banco de dados.

## Funcionalidades

- Codificação e decodificação de mensagens.
- Chave personalizada para gerar o vocabulário de substituição.
- Suporte a acentos, caracteres especiais e emojis.
- Cópia do resultado para a área de transferência.
- Interface responsiva e processamento local.

## Estrutura do projeto

```text
xablau-encode/
├── assets/
│   ├── css/
│   │   └── styles.css       # Estilos da interface
│   └── js/
│       ├── cipher.js        # Lógica de codificação e decodificação
│       └── main.js          # Interações da interface
├── tests/
│   └── cipher.test.js       # Testes do algoritmo
├── index.html               # Estrutura da página
├── package.json             # Scripts do projeto
└── README.md
```

## Como executar

Como o projeto utiliza módulos JavaScript, execute-o por meio de um servidor HTTP local. Uma opção simples é a extensão **Live Server** do Visual Studio Code:

1. Abra a pasta do projeto no VS Code.
2. Inicie o Live Server a partir do arquivo `index.html`.
3. A aplicação será aberta no navegador.

Não é necessário instalar dependências para utilizar a aplicação.

## Testes

Os testes automatizados usam o módulo nativo `node:test` do Node.js. Com o Node.js instalado, execute:

```bash
npm test
```

## Como o algoritmo funciona

1. A mensagem é convertida em bytes UTF-8.
2. Os bytes são combinados com os bytes da chave por uma operação XOR repetida.
3. O resultado é convertido para Base64.
4. Cada caractere do Base64 é substituído por uma palavra do vocabulário. A ordem das palavras é embaralhada de forma determinística a partir da chave.

A mesma chave é necessária para recuperar a mensagem original.

## Observação sobre segurança

O Xablau Encode é um projeto experimental e recreativo. A combinação de XOR com uma chave repetida e substituição de palavras não oferece segurança criptográfica. Não utilize a ferramenta para armazenar ou transmitir senhas, dados pessoais ou qualquer informação sensível.
