import test from 'node:test'
import { ServiceSyncLoteSerieFactory } from '../service-sync-lote-serie-factory.ts';
 

test("", async ()=>{
    
    const service = ServiceSyncLoteSerieFactory.create();

try {
       await service.syncDataByEvent( 
                {
                id: 1,
                tabela_origem: 'lote_serie',
                id_registro : 2,
                tipo_evento: 'INSERT',
                dados_json: null,
                status: 'PENDENTE',
                setor: 0,
                tabela: 0,
                id_message: null,
                id_evento: 1,
                criado_em: '2026-01-01',
            }
        )
} catch (error) {
    console.log(error)
}
         

})