import { Produto } from '../models/Produto.js';

const LIMITE_NOME = 255;
const LIMITE_SKU = 10;

const MENSAGEM_ID_INVALIDO = 'ID de produto inválido.';
const MENSAGEM_NAO_ENCONTRADO = 'Produto não encontrado.';
const MENSAGEM_SKU_DUPLICADO = 'SKU já cadastrado.';
const MENSAGEM_DADOS_INVALIDOS =
    'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.';

export async function listarProdutos(req, res) {
    try {
        const produtos = await Produto.findAll({ order: [['id', 'ASC']] });
        return res.status(200).json(produtos);
    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao listar produtos' });
    }
}

export async function buscarProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de produto inválido.'

        })
    }

    try {
        const produto = await Produto.findByPk(id);

        if (!produto) {
            return res.status(404).json({ mensagem: 'Produto não encontrado.' });
        }
        return res.status(200).json(produto);

    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao buscar produtos' });
    }
}

export async function cadastrarProduto(req, res) {

    const produto = {

        nome: req.body.nome,
        sku: req.body.sku,
        preco: req.body.preco,
        estoque: req.body.estoque
    }

    if (typeof produto.nome !== 'string' || !produto.nome.trim()
        || typeof produto.sku !== 'string' || !produto.sku.trim() || produto.sku.trim().length > 10){

        return res.status(400).json({
            mensagem: 'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.'
        })
    }
    if (typeof produto.preco !=='number' || produto.preco <= 0 || !Number.isInteger(produto.estoque) || produto.estoque < 0){
        return res.status(400).json({
            mensagem: 'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.'
        })
    }

    try {

        produto.nome = produto.nome.trim();
        produto.sku = produto.sku.trim().toUpperCase(); //dexar letra maiúscula


        const produtoExistente = await Produto.findOne({
            where: { sku: produto.sku }
        });

        if (produtoExistente) {
            return res.status(409).json({
                mensagem: 'SKU já cadastrado'
            })
        }

        const produtoCadastrado = await Produto.create(produto);
        return res.status(201).json(produtoCadastrado);
    } catch (erro) {
        return res.status(500).json({ mensagem: 'Erro ao cadastrar produtos' });
    }
}

export async function atualizarProduto(req, res) {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de produto inválido.'

        })
    }

    const produto = {

        nome: req.body.nome,
        sku: req.body.sku,
        preco: req.body.preco,
        estoque: req.body.estoque
    }


    if (typeof produto.nome !== 'string' || !produto.nome.trim()
        || typeof produto.sku !== 'string' || !produto.sku.trim() || produto.sku.length > 10){

        return res.status(400).json({
            mensagem: 'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.'
        })}

    if ( typeof produto.preco !=='number'|| produto.preco > 0 || !Number.isInteger(produto.estoque) || produto.estoque < 0){
        return res.status(400).json({
            mensagem: 'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.'
        })}

    try {

        const produtoEncontrado = await Produto.findByPk(id);

        if (!produtoEncontrado) {
            return res.status(404).json({ mensagem: 'Produto não encontrado.' });

        }

          const produtoExistente = await Produto.findOne({
            where:{sku: produto.sku.trim().toUpperCase()}
        })

        if(produtoExistente && produtoExistente.id !== id){
            return res.status(409).json ({
                mensagem: 'SKU já cadastrado.'
            })
        }


        produto.nome = produto.nome.trim();
        produto.sku = produto.sku.trim().toUpperCase(); //dexar letra maiúscula

        await produtoEncontrado.update(produto);

        return res.status(200).json(produtoEncontrado)
    } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensagem: 'SKU já cadastrado.'
            })
        }
        return res.status(500).json({
            mensagem: 'Erro ao atualizar produto'
        })
    }
}

export async function excluirProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de produto inválido.'

        })
    }

    try {

        const registrosExcluidos = await Produto.destroy({
            where: {
                id: id
            }
        })
        if (registrosExcluidos === 0) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado'
            });
        }
        return res.status(204).end()


    } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensagem

            })
        }
        return res.status(500).json({

        })
    }

}