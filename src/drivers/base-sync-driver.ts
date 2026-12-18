import { type event } from "../contracts/event.ts";
import { type IRepository } from "../contracts/IRepository.ts";
import { type ISyncService } from "../contracts/ISyncService.ts";
import { delay } from "../utils/delay.ts";
 
export abstract class BaseSyncDriver<TErpType> implements ISyncService<TErpType> {

        protected repository: IRepository<TErpType>;

        constructor(repository: IRepository<TErpType>) {
                this.repository = repository;
        }

        abstract deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string; }>;
        abstract submitRequest(data: any): Promise<any>;
        abstract updateRequest(data: any): Promise<any>;
        abstract bulkSubmitRequest(data : any[]): Promise<any[]>;
        abstract mappingToShipping( data: any ):any


        /**
         * Envia os dados em lote e registra no banco de dados
         * @param dataToShipping 
         * @param CHUNK_SIZE 
         */
         protected async syncChunkData(dataToShipping: any[],  moduleName?:string, CHUNK_SIZE = 5000): Promise<void> {
                    let acumulator = 0;

                  console.log(`[!] Encontrado ${dataToShipping.length} de registros de ${moduleName || ''} para envio.`);
                        const dataShippedToInsert:{ mobileCode:number, erpCode:number }[] = [];

                     for(let i = 0; i < dataToShipping.length; i +=CHUNK_SIZE ){
                                            const chunk = dataToShipping.slice(i, i + CHUNK_SIZE);
                                            const payload = chunk.map( ( i )=>{
                                                return this.mappingToShipping(i);
                                            })
                                            acumulator += chunk.length;
                                            await delay(1000, `[V] Enviando ${acumulator} de ${dataToShipping.length} ...`)

                                             const response = await this.bulkSubmitRequest(payload);

                                            for(const data of response){
                                                dataShippedToInsert.push( { erpCode: Number(data.codigo) , mobileCode: Number(data.codigo) })
                                            }
                                        }
                    
                                    const CHUNK_SIZE_LOCAL_INSERT = 5000;
                                        for( let i =0; i < dataShippedToInsert.length; i +=CHUNK_SIZE_LOCAL_INSERT){
                                              const chunk = dataShippedToInsert.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                                            await this.repository.bulkUpInsertSynced(chunk)
                                        }      
            }

         /**
          *  Consulta todos os registros do erp e faz o envio.
          * @param CHUNK_SIZE Quantidade de itens por lote, padrao 5000 
          */
         async syncDatabulkOperation(moduleName?:string, CHUNK_SIZE = 5000): Promise<void> {
             try {
                const dataToShipping = await this.repository.findAll();
                 await this.syncChunkData(dataToShipping, moduleName, CHUNK_SIZE);
                } catch (error) {
                   throw error
             }  
         }

         /**
         * Envia/atualiza as informações atualizadas após a data informada.
         * @param updatedAt Consulta os dados atualizados alterados após esta data.     
         */
        async syncDataUpdatedAt?( updatedAt:string, moduleName?:string, CHUNK_SIZE = 5000){
                try {
                const dataToShipping = await this.repository.findErpUpdatedAt(updatedAt);
                           await this.syncChunkData(dataToShipping, moduleName, CHUNK_SIZE);
                } catch (error) {
                   throw error
             } 
        }


        /**
         * Syncroniza as informações com base nos eventos do sistema.
         * @param event evento vindo do RabbitMQ. 
         * @returns 
         */
        async syncDataByEvent(event: event) {
                 
                const idRegistroNum = Number(event.id_registro);

                // Chamadas usando o repositório padrão genérico
                const syncedRecord = await this.repository.findSyncedByErpCode(idRegistroNum);


                if (event.tipo_evento === 'DELETE') {
                        if (syncedRecord.length) {
                                const { id_mobile } = syncedRecord[0];
                                await this.deleteByCodeRequest(id_mobile);
                                await this.repository.deleteSyncedByErpCode(event.id_registro);
                                return { success: true, message: `Registro ID: (${event.id_registro}) excluído com sucesso!` };
                        }
                        throw new Error(`Recebido evento do tipo (DELETE) da tabela (${event.tabela_origem}), porém o registro não se encontra no mobile.`);
                }

                if (event.tipo_evento === 'UPDATE') {
                        if (syncedRecord.length > 0) {
                                const erpRecords = await this.repository.findErpByCode(event.id_registro);
                                if (erpRecords.length > 0) {
                                        await this.updateRequest(erpRecords[0]);
                                        return { success: true, message: `Registro ID: (${event.id_registro}) atualizado com sucesso!` };
                                } 
                        }else{
                                const erpRecords = await this.repository.findErpByCode(event.id_registro);
                                         const response = await this.submitRequest(erpRecords[0]);
                                        await this.repository.upInsertSynced(response.codigo ?? response.id, event.id_registro);
                                        return { success: true, message: `Registro ID: (${event.id_registro}) enviado com sucesso!` };
                        }
                }

                if (event.tipo_evento === 'INSERT') {
                        if (!syncedRecord.length) {
                                const erpRecords = await this.repository.findErpByCode(event.id_registro);
                                if (erpRecords.length > 0) {
                                        const response = await this.submitRequest(erpRecords[0]);
                                        await this.repository.upInsertSynced(response.codigo ?? response.id, event.id_registro);
                                        return { success: true, message: `Registro ID: (${event.id_registro}) enviado com sucesso!` };
                                }
                        }
                        throw new Error(`Recebido evento do tipo (INSERT) da tabela (${event.tabela_origem}), porém o registro já existe.`);
                }

                return { success: false, message: `Evento inesperado recebido id_registro (${event.id_registro}) tabela_origem: (${event.tabela_origem})` };
        }

       
        


}