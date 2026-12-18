import test from 'node:test'
import assert from "node:assert";
import { createServer } from "node:http";
import { ApiClient } from '../../../services/api-client.ts';
import { ServiceSyncbrand } from '../service-sync-brands-.ts';
import type { cad_pmar } from '../contracts/cad_pmar.ts';
import type { table_enviados } from '../../../contracts/table-enviados.ts';
import type { event } from '../../../contracts/event.ts';
import { type IRepository } from '../../../contracts/IRepository.ts';

type RequestRecord = { method: string; url: string; body: any };
   
function createFakeRepository(initial: { synced?: table_enviados[]; erp?: cad_pmar[] } = {}) {
    const synced = [...(initial.synced ?? [])];
    const erp = [...(initial.erp ?? [])];

    const repo: Partial< IRepository< cad_pmar > > = {
        async findErpByCode(code: number) {
            return erp.filter((item) => item.CODIGO === code);
        },
        async upInsertSynced(mobileCode: number, erpCode: number) {
            const existing = synced.find((item) => item.codigo_sistema === erpCode);
            if (existing) {
                existing.id_mobile = mobileCode;
                return { affectedRows: 1 } as any;
            }
            synced.push({
                id: synced.length + 1,
                id_mobile: mobileCode,
                codigo_sistema: erpCode,
                createdAt: '',
                updatedAt: '',
            });
            return { affectedRows: 1, insertId: synced.length } as any;
        },
        async deleteSyncedByErpCode(code: number) {
            const index = synced.findIndex((item) => item.codigo_sistema === code);
            if (index >= 0) synced.splice(index, 1);
            return { affectedRows: index >= 0 ? 1 : 0 } as any;
        },
        async findSyncedByErpCode(code: number) {
            return synced.filter((item) => item.codigo_sistema === code);
        },

    };

    return { repo, synced, erp };
}

async function createApiServer() {
    const requests: RequestRecord[] = [];
    const server = createServer((req, res) => {
        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        req.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf8');
            const body = raw ? JSON.parse(raw) : null;
            requests.push({ method: req.method ?? '', url: req.url ?? '', body });

            if (req.method === 'POST' && req.url === '/marcas') {
                res.statusCode = 201;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({
                    codigo: 9001,
                    id: String(body.id),
                    descricao: body.descricao,
                    ativo: 'S',
                    data_cadastro: '2026-01-01',
                    data_recadastro: '2026-01-01 00:00:00',
                }));
                return;
            }

            if (req.method === 'PUT' && req.url === '/marcas') {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ ...body, data_cadastro: '2026-01-01', data_recadastro: '2026-01-01 00:00:00' }));
                return;
            }

            if (req.method === 'DELETE' && req.url?.startsWith('/marcas/')) {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ success: true, message: 'ok' }));
                return;
            }

            res.statusCode = 404;
            res.end(JSON.stringify({ message: 'not found' }));
        });
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const api = new ApiClient({
        baseURL: `http://127.0.0.1:${port}`,
        tokenProvider: { getToken: async () => 'test-token' },
    });

    return {
        api,
        requests,
        close: () => new Promise<void>((resolve) => server.close(() => resolve())),
    };
}

function makeEvent(tipo_evento: event['tipo_evento'], id_registro = 10): event {
    return {
        id: 1,
        tabela_origem: 'cad_pmar',
        id_registro,
        tipo_evento,
        dados_json: null,
        status: 'PENDENTE',
        setor: 0,
        tabela: 0,
        id_message: null,
        id_evento: 1,
        criado_em: '2026-01-01',
    };
}

const erpBrand: cad_pmar = {
    CODIGO: 10,
    DESCRICAO: 'Marca Teste',
    DATA_CADASTRO: '2026-01-01',
    NO_SITE: 'N',
    IMPORTADO_SITE: '',
    ALTERADO_SITE: '',
    DATA_RECADASTRO: '',
    DATA_RECAD: '2026-01-01 00:00:00',
    REMOCAO_SITE: '',
};

test('ServiceSyncbrand.syncDataByEvent', async (t) => {
    const server = await createApiServer();
    t.after(async () => { await server.close(); });

    await t.test('INSERT envia marca e registra envio', async () => {
        const { repo, synced } = createFakeRepository({ erp: [erpBrand] });
        const service = new ServiceSyncbrand(server.api, repo as IRepository<cad_pmar> );

        const result = await service.syncDataByEvent(makeEvent('INSERT', 10));

        assert.equal(result.success, true);
        assert.equal(synced.length, 1);
        assert.deepEqual(synced[0], {
            id: 1,
            id_mobile: 9001,
            codigo_sistema: 10,
            createdAt: '',
            updatedAt: '',
        });
        const post = server.requests.find((r) => r.method === 'POST' && r.url === '/marcas');
        assert.ok(post);
        assert.deepEqual(post.body, { ativo: 'S', codigo: 10, descricao: 'Marca Teste', id: '10' });
    });

    await t.test('INSERT duplicado lanca erro', async () => {
        const { repo } = createFakeRepository({
            erp: [erpBrand],
            synced: [{ id: 1, id_mobile: 9001, codigo_sistema: 10, createdAt: '', updatedAt: '' }],
        });
        const service = new ServiceSyncbrand(server.api, repo as IRepository<cad_pmar> );

        await assert.rejects(
            () => service.syncDataByEvent(makeEvent('INSERT', 10)),
            /já existe na tabela de enviados/
        );
    });

    await t.test('UPDATE atualiza marca quando ja sincronizada', async () => {
        server.requests.length = 0;
        const { repo } = createFakeRepository({
            erp: [erpBrand],
            synced: [{ id: 1, id_mobile: 9001, codigo_sistema: 10, createdAt: '', updatedAt: '' }],
        });
        const service = new ServiceSyncbrand(server.api, repo  as IRepository<cad_pmar> );

        const result = await service.syncDataByEvent(makeEvent('UPDATE', 10));

        assert.equal(result.success, true);
        const put = server.requests.find((r) => r.method === 'PUT' && r.url === '/marcas');
        assert.ok(put);
        assert.deepEqual(put.body, { ativo: 'S', codigo: 10, descricao: 'Marca Teste', id: '10' });
    });

    await t.test('DELETE remove no mobile e no controle local', async () => {
        server.requests.length = 0;
        const { repo, synced } = createFakeRepository({
            synced: [{ id: 1, id_mobile: 9001, codigo_sistema: 10, createdAt: '', updatedAt: '' }],
        });
        const service = new ServiceSyncbrand(server.api, repo  as IRepository<cad_pmar> );

        const result = await service.syncDataByEvent(makeEvent('DELETE', 10));

        assert.equal(result.success, true);
        assert.equal(synced.length, 0);
        const del = server.requests.find((r) => r.method === 'DELETE');
        assert.ok(del);
        assert.equal(del.url, '/marcas/9001');
    });

    await t.test('DELETE sem registro sincronizado lanca erro', async () => {
        const { repo } = createFakeRepository();
        const service = new ServiceSyncbrand(server.api, repo as IRepository<cad_pmar> );

        await assert.rejects(
            () => service.syncDataByEvent(makeEvent('DELETE', 10)),
            /não se encontra no mobile/
        );
    });
});
