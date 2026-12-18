import test from "node:test";
import assert from "node:assert";
import { createServer } from "node:http";
import { ApiClient } from "../../../services/api-client.ts";
import { MappingProductShipping } from "../mapping/mapping-product-shipping.ts";
import { ProductShippingService } from "../services/product-shipping-service.ts";
import type { ProductDataAcess } from "../data-acess/product-data-acess.ts";
import type { dataProductErpForShipping } from "../interfaces/data-product-erp-for-shipping.ts";
import type { dataTableMappProduct } from "../interfaces/data-table-mapp-product.ts";
import type { table_enviados } from "../../../contracts/table-enviados.ts";

type RequestRecord = { method: string; url: string; body: any };

function createFakeRepository(initial: { synced?: table_enviados[]; erp?: dataProductErpForShipping[]; mapp?: dataTableMappProduct } = {}) {
    const synced = [...(initial.synced ?? [])];
    const erp = [...(initial.erp ?? [])];
    const mapp: dataTableMappProduct = initial.mapp ?? {
        id: 1,
        num_fabricante: 'sku',
        num_original: 'num_original',
        sku: 'num_fabricante',
        updated_at: '',
    };

    const repo = {
        async searchMappProducts() { return [mapp]; },
        async findSyncedByErpCode(code: number) { return synced.filter((i) => i.codigo_sistema === code); },
        async findErpByCode(code: number) { return erp.filter((i) => i.codigo === code); },
        async findAll() { return [...erp]; },
        async deleteSyncedByErpCode(code: number) {
            const idx = synced.findIndex((i) => i.codigo_sistema === code);
            if (idx >= 0) synced.splice(idx, 1);
            return { affectedRows: idx >= 0 ? 1 : 0 } as any;
        },
        async upInsertSynced(mobileCode: number, erpCode: number) {
            const existing = synced.find((i) => i.codigo_sistema === erpCode);
            if (existing) existing.id_mobile = mobileCode;
            else synced.push({ id: synced.length + 1, id_mobile: mobileCode, codigo_sistema: erpCode, createdAt: '', updatedAt: '' });
            return { affectedRows: 1 } as any;
        },
        async findErpUpdatedAt() { return [...erp]; },
        async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number }[]) {
            for (const item of data) {
                const existing = synced.find((i) => i.codigo_sistema === item.erpCode);
                if (existing) existing.id_mobile = item.mobileCode;
                else synced.push({ id: synced.length + 1, id_mobile: item.mobileCode, codigo_sistema: item.erpCode, createdAt: '', updatedAt: '' });
            }
            return { affectedRows: data.length } as any;
        },
        async searchShippedProducts(_db: string, search: Partial<table_enviados>) {
            return synced.filter((i) => i.codigo_sistema === search.codigo_sistema);
        },
    } as unknown as ProductDataAcess;

    return { repo, synced, erp, mapp };
}

async function createApiServer() {
    const requests: RequestRecord[] = [];
    const server = createServer((req, res) => {
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(Buffer.from(c)));
        req.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf8');
            const body = raw ? JSON.parse(raw) : null;
            requests.push({ method: req.method ?? '', url: req.url ?? '', body });

            if (req.method === 'POST' && req.url === '/produtos') {
                res.statusCode = 201;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ ...body, codigo: 9002 }));
                return;
            }
            if (req.method === 'PUT' && req.url === '/produtos') {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify(body));
                return;
            }
            if (req.method === 'DELETE' && req.url?.startsWith('/produtos/')) {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                res.end(JSON.stringify({ success: true, message: 'ok' }));
                return;
            }
            if (req.method === 'POST' && req.url === '/bulk/produtos') {
                res.statusCode = 200;
                res.setHeader('content-type', 'application/json');
                const items = Array.isArray(body) ? body : [];
                res.end(JSON.stringify(items.map((i: any) => ({ codigo: i.codigo, id: i.id }))));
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

    return { api, requests, close: () => new Promise<void>((resolve) => server.close(() => resolve())) };
}

const erpProduct: dataProductErpForShipping = {
    codigo: 10,
    preco: 99.5,
    grupo: 1,
    controle_lote_serie: 'N',
    unidade_medida: 'UN',
    descricao: 'Produto Teste',
    num_fabricante: 'FAB-1',
    num_original: 'ORIG-1',
    sku: 'SKU-1',
    outro_cod2: '',
    marca: 2,
    ativo: 'S',
    tipo: 1,
    class_fiscal: '0000.00.00',
    origem: '0',
    cst: '000',
    data_cadastro: '2026-01-01',
    observacoes1: '',
    observacoes2: '',
    observacoes3: '',
    estoque: 0,
};

function makeEvent(tipo_evento: 'INSERT' | 'UPDATE' | 'DELETE', id_registro = 10) {
    return {
        id: 1,
        tabela_origem: 'cad_prod',
        id_registro,
        tipo_evento,
        dados_json: null,
        status: 'PENDENTE',
        setor: 0,
        tabela: 0,
        id_message: null,
        id_evento: 1,
        criado_em: '2026-01-01',
    } as any;
}

test('ProductShippingService (driver)', async (t) => {
    const server = await createApiServer();
    t.after(async () => { await server.close(); });

    await t.test('INSERT envia produto com mapeamento e registra envio', async () => {
        const { repo, synced } = createFakeRepository({ erp: [erpProduct] });
        const service = new ProductShippingService(new MappingProductShipping(), repo, 'PUB', 'MOB', server.api);

        const result = await service.syncDataByEvent(makeEvent('INSERT', 10));

        assert.equal(result.success, true);
        assert.equal(synced[0].id_mobile, 9002);
        const post = server.requests.find((r) => r.method === 'POST' && r.url === '/produtos');
        assert.ok(post);
        assert.equal(post.body.id, '10');
        assert.equal(post.body.num_fabricante, 'SKU-1');
        assert.equal(post.body.sku, 'FAB-1');
        assert.equal(post.body.codigo, 10);
    });

    await t.test('UPDATE atualiza produto j� sincronizado', async () => {
        server.requests.length = 0;
        const { repo } = createFakeRepository({
            erp: [erpProduct],
            synced: [{ id: 1, id_mobile: 9002, codigo_sistema: 10, createdAt: '', updatedAt: '' }],
        });
        const service = new ProductShippingService(new MappingProductShipping(), repo, 'PUB', 'MOB', server.api);

        const result = await service.syncDataByEvent(makeEvent('UPDATE', 10));

        assert.equal(result.success, true);
        const put = server.requests.find((r) => r.method === 'PUT' && r.url === '/produtos');
        assert.ok(put);
        assert.equal(put.body.codigo, 10);
    });

    await t.test('DELETE remove no mobile e no controle local', async () => {
        server.requests.length = 0;
        const { repo, synced } = createFakeRepository({
            synced: [{ id: 1, id_mobile: 9002, codigo_sistema: 10, createdAt: '', updatedAt: '' }],
        });
        const service = new ProductShippingService(new MappingProductShipping(), repo, 'PUB', 'MOB', server.api);

        const result = await service.syncDataByEvent(makeEvent('DELETE', 10));

        assert.equal(result.success, true);
        assert.equal(synced.length, 0);
        const del = server.requests.find((r) => r.method === 'DELETE');
        assert.ok(del);
        assert.equal(del.url, '/produtos/9002');
    });

    await t.test('syncDatabulkOperation envia em lote e registra', async () => {
        server.requests.length = 0;
        const products = [erpProduct, { ...erpProduct, codigo: 11, descricao: 'P2' }];
        const { repo, synced } = createFakeRepository({ erp: products as any });
        const service = new ProductShippingService(new MappingProductShipping(), repo, 'PUB', 'MOB', server.api);

        await service.syncDatabulkOperation();

        const bulk = server.requests.find((r) => r.method === 'POST' && r.url === '/bulk/produtos');
        assert.ok(bulk);
        assert.equal(bulk.body.length, 2);
        assert.equal(synced.length, 2);
    });
});