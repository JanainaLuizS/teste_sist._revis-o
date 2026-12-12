import { spawnSync } from 'node:child_process';
import { readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arquivoResultado = join(tmpdir(), 'vitest-resultado-' + process.pid + '.json');
const comando = spawnSync(process.execPath, [
    '--env-file=.env.test',
    './node_modules/vitest/vitest.mjs',
    'run',
    '--reporter=json',
    '--outputFile=' + arquivoResultado
], { cwd: process.cwd(), encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });

if (comando.stdout) process.stdout.write(comando.stdout);
if (comando.stderr) process.stderr.write(comando.stderr);

let passou = 0;
let executouRelatorio = false;
try {
    const relatorio = JSON.parse(readFileSync(arquivoResultado, 'utf8'));
    executouRelatorio = true;
    for (const arquivo of relatorio.testResults || []) {
        for (const teste of arquivo.assertionResults || []) {
            const texto = teste.fullName || teste.title || 'Cenário';
            const pontos = Number((texto.match(/\[(\d+) pts\]/) || [])[1] || 0);
            const aprovado = teste.status === 'passed';
            if (aprovado) passou += pontos;
            process.stdout.write(`${aprovado ? 'PASSOU' : 'FALHOU'} ${aprovado ? pontos : 0}/${pontos} pts - ${texto.replace(/^.*?\]\s*/, '')}\n`);
        }
    }
} catch (erro) {
    process.stdout.write('Não foi possível ler o relatório. Confira as dependências e a configuração do banco de testes.\n');
}
try { unlinkSync(arquivoResultado); } catch {}
process.stdout.write(`\nNOTA: ${passou}/60 pontos\n`);
if (!executouRelatorio || comando.error) process.exitCode = 1;
else process.exitCode = comando.status === 0 ? 0 : 1;
