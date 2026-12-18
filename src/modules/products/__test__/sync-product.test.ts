import test from "node:test";
import { ProductShippingFactory } from "../services/product-shipping-factory.ts";

test("Test SyncProduct ", async ()=>{
    const service = ProductShippingFactory.createProductShipping();
    await service.syncDataByEvent({
                id: 1,
                tabela_origem: 'cad_prod',
                id_registro : 2,
                tipo_evento: 'UPDATE',
                dados_json: null,
                status: 'PENDENTE',
                setor: 0,
                tabela: 0,
                id_message: null,
                id_evento: 1,
                criado_em: '2026-01-01',
    })
})