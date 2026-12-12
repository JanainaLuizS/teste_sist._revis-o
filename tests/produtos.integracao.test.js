import { expect, it, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { sequelize } from '../database.js';
import { Produto } from '../models/Produto.js';

// Cria um produto direto no banco. Os campos informados sobrescrevem os padrões.
function criarProduto(dados = {}) {
    return Produto.create({
        nome: 'Teclado Mecânico',
        sku: 'TEC-001',
        preco: 199.9,
        estoque: 10,
        ...dados
    });
}

beforeAll(async function () {
    await sequelize.sync();
});

beforeEach(async function () {
    await Produto.destroy({ where: {} });
});

afterAll(async function () {
    await Produto.destroy({ where: {} });
    await sequelize.close();
});

// ======================= GET /produtos =======================

it('[3 pts] GET /produtos retorna uma lista vazia quando não há produtos', async function () {
    const resposta = await request(app).get('/produtos');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual([]);
});

it('[3 pts] GET /produtos retorna produtos em ordem crescente de ID', async function () {
    const primeiro = await criarProduto({ sku: 'TEC-001' });
    const segundo = await criarProduto({ sku: 'MOU-002', nome: 'Mouse Sem Fio' });

    const resposta = await request(app).get('/produtos');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(2);
    expect(resposta.body[0].id).toBe(primeiro.id);
    expect(resposta.body[1].id).toBe(segundo.id);
});

// ===================== GET /produtos/:id =====================

it('[3 pts] GET /produtos/:id retorna os dados de um produto existente', async function () {
    const produto = await criarProduto({ nome: 'Monitor 24 polegadas', sku: 'MON-024', preco: 899.5, estoque: 4 });

    const resposta = await request(app).get('/produtos/' + produto.id);

    expect(resposta.status).toBe(200);
    expect(resposta.body.id).toBe(produto.id);
    expect(resposta.body.nome).toBe('Monitor 24 polegadas');
    expect(resposta.body.sku).toBe('MON-024');
    expect(resposta.body.preco).toBe(899.5);
    expect(resposta.body.estoque).toBe(4);
});

it('[2 pts] GET /produtos/:id retorna 400 quando o ID é inválido', async function () {
    const resposta = await request(app).get('/produtos/abc');

    expect(resposta.status).toBe(400);
});

it('[3 pts] GET /produtos/:id retorna 404 com mensagem JSON quando o produto não existe', async function () {
    const produto = await criarProduto();
    await Produto.destroy({ where: { id: produto.id } });

    const resposta = await request(app).get('/produtos/' + produto.id);

    expect(resposta.status).toBe(404);
    expect(resposta.body.mensagem).toBe('Produto não encontrado.');
});

// ======================== POST /produtos ========================

it('[6 pts] POST /produtos cadastra um produto válido (aceitando estoque zero)', async function () {
    const dados = { nome: 'Webcam Full HD', sku: 'WEB-1080', preco: 249.9, estoque: 0 };

    const resposta = await request(app).post('/produtos').send(dados);

    expect(resposta.status).toBe(201);
    expect(resposta.body.id).toBeTruthy();
    expect(resposta.body.nome).toBe('Webcam Full HD');
    expect(resposta.body.sku).toBe('WEB-1080');
    expect(resposta.body.preco).toBe(249.9);
    expect(resposta.body.estoque).toBe(0);
});

it('[3 pts] POST /produtos retorna 400 quando um campo obrigatório está ausente ou vazio', async function () {
    const semNome = await request(app).post('/produtos').send({ sku: 'AAA-001', preco: 10, estoque: 1 });
    const skuEmBranco = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: '   ', preco: 10, estoque: 1 });
    const semEstoque = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'AAA-002', preco: 10 });

    expect(semNome.status).toBe(400);
    expect(skuEmBranco.status).toBe(400);
    expect(semEstoque.status).toBe(400);
});

it('[3 pts] POST /produtos retorna 400 quando o SKU tem mais de 10 caracteres', async function () {
    const resposta = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'ABCDEFGHIJK', preco: 10, estoque: 1 });

    expect(resposta.status).toBe(400);
});

it('[4 pts] POST /produtos retorna 400 quando o preço não é maior que zero ou o estoque é inválido', async function () {
    const precoZero = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'BBB-001', preco: 0, estoque: 1 });
    const precoTexto = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'BBB-002', preco: '10', estoque: 1 });
    const estoqueNegativo = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'BBB-003', preco: 10, estoque: -1 });
    const estoqueDecimal = await request(app).post('/produtos').send({ nome: 'Cabo USB', sku: 'BBB-004', preco: 10, estoque: 1.5 });

    expect(precoZero.status).toBe(400);
    expect(precoTexto.status).toBe(400);
    expect(estoqueNegativo.status).toBe(400);
    expect(estoqueDecimal.status).toBe(400);
});

it('[3 pts] POST /produtos retorna 409 quando o SKU já está cadastrado', async function () {
    await criarProduto({ sku: 'TEC-001' });

    const resposta = await request(app).post('/produtos').send({ nome: 'Outro Teclado', sku: 'TEC-001', preco: 150, estoque: 3 });

    expect(resposta.status).toBe(409);
});

it('[2 pts] POST /produtos remove espaços do nome e do SKU e salva o SKU em maiúsculas', async function () {
    const resposta = await request(app).post('/produtos').send({ nome: '  Headset Gamer  ', sku: '  hdt-77  ', preco: 320, estoque: 8 });

    expect(resposta.status).toBe(201);
    expect(resposta.body.nome).toBe('Headset Gamer');
    expect(resposta.body.sku).toBe('HDT-77');
});

// ====================== PUT /produtos/:id ======================

it('[4 pts] PUT /produtos/:id atualiza os dados do produto', async function () {
    const produto = await criarProduto({ sku: 'TEC-001', preco: 199.9, estoque: 10 });
    const novosDados = { nome: 'Teclado Mecânico RGB', sku: 'TEC-001', preco: 249.9, estoque: 25 };

    const resposta = await request(app).put('/produtos/' + produto.id).send(novosDados);
    const consulta = await request(app).get('/produtos/' + produto.id);

    expect(resposta.status).toBe(200);
    expect(resposta.body.nome).toBe('Teclado Mecânico RGB');
    expect(resposta.body.preco).toBe(249.9);
    expect(resposta.body.estoque).toBe(25);
    expect(consulta.body.nome).toBe('Teclado Mecânico RGB');
});

it('[4 pts] PUT /produtos/:id retorna 400 quando o preço ou o estoque são inválidos', async function () {
    const produto = await criarProduto();

    const precoNegativo = await request(app).put('/produtos/' + produto.id).send({ nome: 'Teclado', sku: 'TEC-001', preco: -5, estoque: 10 });
    const estoqueNegativo = await request(app).put('/produtos/' + produto.id).send({ nome: 'Teclado', sku: 'TEC-001', preco: 199.9, estoque: -1 });

    expect(precoNegativo.status).toBe(400);
    expect(estoqueNegativo.status).toBe(400);
});

it('[3 pts] PUT /produtos/:id retorna 409 quando o SKU pertence a outro produto, mesmo em minúsculas', async function () {
    const teclado = await criarProduto({ sku: 'TEC-001' });
    await criarProduto({ sku: 'MOU-002', nome: 'Mouse Sem Fio' });

    const resposta = await request(app).put('/produtos/' + teclado.id).send({ nome: 'Teclado Mecânico', sku: 'mou-002', preco: 199.9, estoque: 10 });

    expect(resposta.status).toBe(409);
});

it('[2 pts] PUT /produtos/:id retorna 400 quando o ID é inválido', async function () {
    const resposta = await request(app).put('/produtos/abc').send({ nome: 'Teclado', sku: 'TEC-001', preco: 199.9, estoque: 10 });

    expect(resposta.status).toBe(400);
});

it('[2 pts] PUT /produtos/:id retorna 404 com mensagem JSON quando o produto não existe', async function () {
    const produto = await criarProduto();
    await Produto.destroy({ where: { id: produto.id } });

    const resposta = await request(app).put('/produtos/' + produto.id).send({ nome: 'Teclado', sku: 'TEC-001', preco: 199.9, estoque: 10 });

    expect(resposta.status).toBe(404);
    expect(resposta.body.mensagem).toBe('Produto não encontrado.');
});

// ===================== DELETE /produtos/:id =====================

it('[5 pts] DELETE /produtos/:id exclui o produto e retorna 204 sem corpo', async function () {
    const produto = await criarProduto();

    const resposta = await request(app).delete('/produtos/' + produto.id);
    const consulta = await request(app).get('/produtos/' + produto.id);

    expect(resposta.status).toBe(204);
    expect(resposta.text).toBe('');
    expect(consulta.status).toBe(404);
});

it('[2 pts] DELETE /produtos/:id retorna 400 quando o ID é inválido', async function () {
    const resposta = await request(app).delete('/produtos/abc');

    expect(resposta.status).toBe(400);
});

it('[3 pts] DELETE /produtos/:id retorna 404 com mensagem JSON quando o produto não existe', async function () {
    const produto = await criarProduto();
    await Produto.destroy({ where: { id: produto.id } });

    const resposta = await request(app).delete('/produtos/' + produto.id);

    expect(resposta.status).toBe(404);
    expect(resposta.body.mensagem).toBe('Produto não encontrado.');
});
