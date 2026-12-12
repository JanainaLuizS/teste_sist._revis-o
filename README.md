# Prova prática — Cadastro de produtos

## Objetivo

Complete `controllers/produtoController.js` e `routes/produtoRoutes.js` para fazer os testes de integração passarem. Os títulos dos testes indicam o comportamento esperado e a pontuação de cada cenário.

A entidade tem quatro campos:

| Campo     | Tipo    | Regras                                                                 |
| --------- | ------- | ---------------------------------------------------------------------- |
| `nome`    | texto   | obrigatório, até 255 caracteres                                        |
| `sku`     | texto   | obrigatório, até **10 caracteres**, único entre os produtos            |
| `preco`   | número  | obrigatório, maior que zero (ex.: `199.9`)                             |
| `estoque` | inteiro | obrigatório, maior ou igual a zero (`0` é aceito)                      |

Regras adicionais:

- `nome` e `sku` devem ser textos; espaços no início e no fim são removidos antes de salvar.
- O `sku` é sempre salvo em **letras maiúsculas** (`hdt-77` vira `HDT-77`). Por isso, `mou-002` e `MOU-002` são considerados o mesmo SKU.
- `preco` e `estoque` devem ser enviados como números no JSON. Um preço enviado como texto (`"10"`) é inválido.

## Preparação

1. Instale as dependências com `npm install`.
2. Crie um banco MySQL exclusivo para os testes, por exemplo: `CREATE DATABASE produtos_teste;`.
3. Copie `.env.test.example` para `.env.test` e informe os dados corretos de acesso ao MySQL.
4. Execute `npm test` para rodar os testes e ver a nota de 0 a 60 pontos.

O comando mostra o resultado de cada cenário e soma os pontos dos testes aprovados. Para produto inexistente, a API deve responder com HTTP 404 e JSON contendo a mensagem `Produto não encontrado.`; o 404 padrão do Express não satisfaz o teste. `npm run test:vitest` executa o Vitest diretamente, sem a nota resumida.

A tabela `produtos` é criada pelo Sequelize. Use somente o banco de testes: a suíte apaga os registros dessa tabela antes de cada cenário e ao terminar.

## Distribuição da pontuação

- Básico — 20 pontos: listagem, consulta, cadastro válido e exclusão válida.
- Intermediário — 24 pontos: ID inválido ou sem registro na consulta, campos obrigatórios, SKU, preço e estoque inválidos, duplicidade, normalização dos textos e atualização válida.
- Avançado — 16 pontos: rejeição de atualização e casos de erro em atualização e exclusão.

A nota é a soma dos pontos dos cenários aprovados.
