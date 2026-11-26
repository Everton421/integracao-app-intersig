import dbConn, { ESTOQUE, MOBILE, PUBLICO } from "../../../database/connection/database-connection.ts";
import { LoteSerieSectorRepository } from "../../lote-serie-setor/repository/lote-serie-setor-respository.ts";
import { LoteSerieRepository } from "../../lotes-series/repository/lote-serie-repository.ts";
import { ProdSectorDataAcess } from "../../product-sector/prod-sector-data-acess.ts";
import { type EventRequirement } from "../contracts/event-requirement.ts";
import { RequirementDataAcess } from "../requirement-data-acess.ts";
import { ProcessStockErp } from "../services/process-stock-erp.service.ts";

export class ReceiveRequirementSubmitted {

        /**
         * Função para receber os requerimento efetuado, cria os movimentos no sistema e movimenta o estoque dos produtos e das series.
         * @param event evento ou dados do requerimento vindo da request da api.
         * @returns 
         */
    static async receive(event: EventRequirement) // : Promise<{ success: boolean; message: string | null }> 
    {
        console.log(event.itens[0].lotes_series );
         
        let resultFunction = { success: false, message: null } as { success: boolean; message: string | null };
            
        const loteSerieRepository = new LoteSerieRepository(dbConn, ESTOQUE, MOBILE, PUBLICO);

        const connection = await dbConn.getConnection();
          const processStockErp = new ProcessStockErp(
            new ProdSectorDataAcess(dbConn, String(ESTOQUE)) ,  String(ESTOQUE), new LoteSerieSectorRepository(dbConn, String(ESTOQUE), MOBILE )
          )   
        try {

            await connection.beginTransaction();

            const  resultVerifyRequirementSubmited   = await RequirementDataAcess.findRequirementSubmitedByCodeMobile(event.codigo) 

            if (resultVerifyRequirementSubmited.length > 0) {
                console.log(`[V] Efetuando requerimento no sistema ${event.codigo} ...`);

                const { codigo, ...dataRequirementRequest } = event;

                // dados do requerimento registrado na tabela requerimentos enviados.
                const dataRequirementSubmitedIntegration = resultVerifyRequirementSubmited[0];

                // consulta os dados do requerimento no erp.
                const dataRequerimentErp = await  RequirementDataAcess.findRequirementErpByCode(dataRequirementSubmitedIntegration.codigo_sistema);
                if(dataRequerimentErp.length > 0 ){
                    console.log(`[V] Requerimento codigo: ${dataRequirementSubmitedIntegration.codigo_sistema} encontrado no sistema.`)

                     if ( dataRequerimentErp[0].SITUACAO == 'A' && dataRequirementRequest.situacao == 'E') {
                            console.log(`[V] Efetuando requerimento  ${dataRequirementSubmitedIntegration.codigo_sistema}  no sistema.`)
                        
                            await RequirementDataAcess.updateRequirement(dataRequirementRequest, dataRequirementSubmitedIntegration.codigo_sistema);

                        
                                for( const itenRequiriment of dataRequirementRequest.itens ){
                                        const { produto , quantidade } = itenRequiriment;
                                        const  { setor_destino , setor_origem } = dataRequirementRequest;
                                        // processa os produtos nos setores
                                        await processStockErp.updateStockProductSectorsErp( produto, setor_origem, setor_destino, quantidade );
                                    
                                     for( const serieReq of itenRequiriment.lotes_series ){

                                            // obtem o codigo da serie vindo da tabela de enviados.
                                            const [{ codigo_sistema  }] = await loteSerieRepository.findLoteSerieSyncedIn([serieReq.lote_serie]);
                                              
                                            if(!codigo_sistema) {
                                                console.log(`[!] Lote serie Mobile: ${serieReq.lote_serie} não possui vinculo com o sistema`);
                                                continue;
                                            }

                                        // processa os lote series do produto vindo do requerimento 
                                        await processStockErp.updateStockLoteSeriesSectors(produto , codigo_sistema, setor_origem, setor_destino, serieReq.quantidade   )
                                    }
                              }

                        resultFunction.success = true;
                        return resultFunction;
                    }else{
                     console.log(`[V] Requerimento codigo: ${dataRequirementSubmitedIntegration.codigo_sistema} com situação diferente da esperada, situação [ERP] ${dataRequerimentErp[0].SITUACAO} situacao [MOBILE] ${dataRequirementRequest.situacao}.`)

                    }
                }
              
                } else {
                    resultFunction.message = `[X] Requerimento ${event.codigo} não foi encontrado na tabela de requerimentos enviados.`;
                    resultFunction.success = false;
                }


            await connection.commit();

        } catch (e) {
            await connection.rollback();

            console.log(`[X] Ocorreu um erro ao tentar processar requerimento ${event.codigo}`, e);
            resultFunction.message = `[X] Erro ao processar requerimento ${event.codigo}.`;

        } finally {
            connection.release();
            return resultFunction;
        }
         
    }
}

   