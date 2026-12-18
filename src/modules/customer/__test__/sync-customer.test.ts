import test from 'node:test';
import { ServiceSyncCustomerFactory } from '../service-sync-customers-factory.ts';



test("", async ()=>{
    
    const serviceSyncCustomers = ServiceSyncCustomerFactory.create();

try {
       await serviceSyncCustomers.syncDataByEvent( 
                {
                id: 1,
                tabela_origem: 'cad_clie',
                id_registro : 1,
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