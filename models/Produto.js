import { DataTypes } from 'sequelize';
import { sequelize } from '../database.js';

export const Produto = sequelize.define('Produto', {
    nome: DataTypes.STRING,
    sku: DataTypes.STRING,
    preco: DataTypes.DOUBLE,
    estoque: DataTypes.INTEGER
}, { tableName: 'produtos' });
