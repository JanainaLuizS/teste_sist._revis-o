import { Produto } from '../models/Produto.js';

// Limites máximos de caracteres para os campos de texto
const LIMITE_NOME = 255;
const LIMITE_SKU = 10;

// Mensagens padronizadas para evitar erros de digitação ou ponto final faltando
const MENSAGEM_ID_INVALIDO = 'ID de produto inválido.';
const MENSAGEM_NAO_ENCONTRADO = 'Produto não encontrado.';
const MENSAGEM_SKU_DUPLICADO = 'SKU já cadastrado.';
const MENSAGEM_DADOS_INVALIDOS =
    'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.';

// Função auxiliar reutilizada no cadastro (POST) e na atualização (PUT)
function dadosProdutoValidos({ nome, sku, preco, estoque }) {
    // Valida nome e SKU: precisam ser string, não vazios após trim() e dentro do limite
    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > LIMITE_NOME ||
        typeof sku !== 'string' ||
        !sku.trim() ||
        sku.trim().length > LIMITE_SKU
    ) {
        return false;
    }

    // Valida preço (número finito maior que zero) e estoque (inteiro >= 0)
    if (
        typeof preco !== 'number' ||
        !Number.isFinite(preco) ||
        preco <= 0 ||
        !Number.isInteger(estoque) ||
        estoque < 0
    ) {
        return false;
    }

    return true;
}

// GET /produtos -> lista todos os produtos ordenados pelo ID crescente
export async function listarProdutos(req, res) {
    try {
        const produtos = await Produto.findAll({ order: [['id', 'ASC']] });
        return res.status(200).json(produtos);
    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao listar produtos.' });
    }
}

// GET /produtos/:id -> busca um produto específico pelo ID
export async function buscarProduto(req, res) {
    // Converte o parâmetro da URL para número e valida se é inteiro >= 1
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: MENSAGEM_ID_INVALIDO });
    }

    try {
        const produto = await Produto.findByPk(id);

        // Se não encontrou no banco, retorna 404 com a mensagem exigida pelo teste
        if (!produto) {
            return res.status(404).json({ mensagem: MENSAGEM_NAO_ENCONTRADO });
        }

        return res.status(200).json(produto);
    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao buscar produto.' });
    }
}

// POST /produtos -> cadastra um novo produto
export async function cadastrarProduto(req, res) {
    const produto = {
        nome: req.body.nome,
        sku: req.body.sku,
        preco: req.body.preco,
        estoque: req.body.estoque
    };

    // Rejeita dados inválidos antes de acessar o banco
    if (!dadosProdutoValidos(produto)) {
        return res.status(400).json({ mensagem: MENSAGEM_DADOS_INVALIDOS });
    }

    try {
        // Remove espaços das pontas e padroniza o SKU em maiúsculas
        produto.nome = produto.nome.trim();
        produto.sku = produto.sku.trim().toUpperCase();

        // Verifica se já existe outro produto com o mesmo SKU
        const produtoExistente = await Produto.findOne({
            where: { sku: produto.sku }
        });

        if (produtoExistente) {
            return res.status(409).json({ mensagem: MENSAGEM_SKU_DUPLICADO });
        }

        const produtoCadastrado = await Produto.create(produto);
        return res.status(201).json(produtoCadastrado);
    } catch (erro) {
        // Caso o banco acuse duplicidade na coluna UNIQUE
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ mensagem: MENSAGEM_SKU_DUPLICADO });
        }

        return res.status(500).json({ mensagem: 'Erro ao cadastrar produto.' });
    }
}

// PUT /produtos/:id -> atualiza um produto existente
export async function atualizarProduto(req, res) {
    // Valida o ID da URL antes de prosseguir
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: MENSAGEM_ID_INVALIDO });
    }

    const produto = {
        nome: req.body.nome,
        sku: req.body.sku,
        preco: req.body.preco,
        estoque: req.body.estoque
    };

    // Reaproveita a mesma função de validação do cadastro
    if (!dadosProdutoValidos(produto)) {
        return res.status(400).json({ mensagem: MENSAGEM_DADOS_INVALIDOS });
    }

    try {
        const produtoEncontrado = await Produto.findByPk(id);

        if (!produtoEncontrado) {
            return res.status(404).json({ mensagem: MENSAGEM_NAO_ENCONTRADO });
        }

        const nomeLimpo = produto.nome.trim();
        const skuLimpo = produto.sku.trim().toUpperCase();

        // Verifica duplicidade de SKU, permitindo manter o SKU do próprio registro (id)
        const produtoExistente = await Produto.findOne({
            where: { sku: skuLimpo }
        });

        if (produtoExistente && produtoExistente.id !== id) {
            return res.status(409).json({ mensagem: MENSAGEM_SKU_DUPLICADO });
        }

        await produtoEncontrado.update({
            nome: nomeLimpo,
            sku: skuLimpo,
            preco: produto.preco,
            estoque: produto.estoque
        });

        return res.status(200).json(produtoEncontrado);
    } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ mensagem: MENSAGEM_SKU_DUPLICADO });
        }

        return res.status(500).json({ mensagem: 'Erro ao atualizar produto.' });
    }
}

// DELETE /produtos/:id -> exclui um produto pelo ID
export async function excluirProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: MENSAGEM_ID_INVALIDO });
    }

    try {
        // destroy() retorna a quantidade de registros removidos
        const registrosExcluidos = await Produto.destroy({
            where: { id }
        });

        if (registrosExcluidos === 0) {
            return res.status(404).json({ mensagem: MENSAGEM_NAO_ENCONTRADO });
        }

        // 204 No Content sem corpo na resposta
        return res.status(204).end();
    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao excluir produto.' });
    }
}
