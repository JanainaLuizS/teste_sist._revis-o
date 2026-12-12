import express from 'express';
import { produtoRoutes } from './routes/produtoRoutes.js';

export const app = express();
app.use(express.json());
app.use('/produtos', produtoRoutes);
