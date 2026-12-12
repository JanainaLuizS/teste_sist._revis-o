import { Router } from 'express';
import {
    listarProdutos,
    buscarProduto,
    cadastrarProduto,
    atualizarProduto,
    excluirProduto
} from '../controllers/produtoController.js';

export const produtoRoutes = Router();

produtoRoutes.get('/', listarProdutos);
produtoRoutes.get('/:id', buscarProduto);
produtoRoutes.post('/', cadastrarProduto);
produtoRoutes.put('/:id', atualizarProduto);
produtoRoutes.delete('/:id', excluirProduto);
