 
import { type ResultSetHeader } from "mysql2";
import { type table_enviados } from "../../../contracts/table-enviados.ts";
import dbConn, { ESTOQUE, MOBILE } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { DateService } from "../../../utils/date.ts";
import { LoteSerieRepository } from "../../lotes-series/repository/lote-serie-repository.ts";
import { ReceiveLoteSerieService } from "../../lotes-series/service/service-receive-lote-serie.ts";

type responseloteSerieSetorRequest = {
    setor: number,
    produto: number,
    lote_serie: number,
    estoque: number,
    lote: null | string,
    serie: null | string,
    data_recadastro:string
}
 
export type LoteSerieSetorInput = {
    setor: number;
    produto: number;
    lote_serie: number;
    estoque: number;
};

 export  class ReceiveLoteSerieSetor {
        private api:ApiClient 
        private dateService: DateService
        private loteSerieRepository:LoteSerieRepository
        private receiveLoteSerieService:ReceiveLoteSerieService

        constructor(api:ApiClient, dateService: DateService, loteSerieRepository:LoteSerieRepository,receiveLoteSerieService: ReceiveLoteSerieService ){
            this.api = api;
            this.dateService = dateService
            this.loteSerieRepository = loteSerieRepository;
            this.receiveLoteSerieService = receiveLoteSerieService;
        }
        


    private async processInERP( loteSerieSetor: responseloteSerieSetorRequest[]){
            if(loteSerieSetor.length){
            const  databaseEstoque = `\`${ESTOQUE}\``;
            
            const idsLoteSeries = loteSerieSetor.map(( i )=>i.lote_serie);

            // obtem os lote_series que nao possuem registro de sincronização.
            let arrLotesSeriesSetor = await this.loteSerieRepository.findLoteSerieSyncedIn(idsLoteSeries);

            const syncedIds = new Set( arrLotesSeriesSetor.map(( item ) => item.id_mobile));

                // ids das series que nao possuem vinculo.
            const idsSeriesNotSynced = idsLoteSeries.filter((id) =>!syncedIds.has(id));

                // obtem o vinculo da series que faltam.
            if( idsSeriesNotSynced.length > 0 ){
                const CHUNK = 1000;
                // tenta registrar a serie no sistema
                for(let i =0; i <= idsSeriesNotSynced.length; i += CHUNK ){
                    const chunk = idsSeriesNotSynced.slice(i, i + CHUNK);
                            for(const loteSerieTosync of chunk){
                                await this.receiveLoteSerieService.receiveLoteSerieByCode(loteSerieTosync);
                            }
                }
            arrLotesSeriesSetor = await this.loteSerieRepository.findLoteSerieSyncedIn(idsLoteSeries);
                }

            if(arrLotesSeriesSetor.length > 0 ){

                    for(const loteSerie of loteSerieSetor ){

                        const { codigo_sistema } =arrLotesSeriesSetor[0];
                
                        // const sqlVerifyLoteSerieSetor = `SELECT * FROM ${databaseEstoque}.lote_serie_setor WHERE PRODUTO = ? AND LOTE_SERIE = ? AND SETOR = ? ;`;
                        //     const values = [loteSerie.produto, codigo_sistema,  loteSerie.setor]
                        //     const [verifyLoteSerieSetor] = await dbConn.query(sqlVerifyLoteSerieSetor, values);
                        //     const arrVerifyLoteSerieSetor = verifyLoteSerieSetor as { SETOR:number, PRODUTO: number, LOTE_SERIE: string , ESTOQUE: number, id:number }[]

                            
                            // if(arrVerifyLoteSerieSetor.length > 0 ){

                            //     const sqlUpdateLoteSerieSetor =  `UPDATE ${databaseEstoque}.lote_serie_setor SET ESTOQUE = ${loteSerie.estoque} WHERE PRODUTO = '${loteSerie.produto}' AND LOTE_SERIE = '${codigo_sistema}' AND SETOR = '${loteSerie.setor}';`;
                            //     const [verifyLoteSerieSetor] = await dbConn.query(sqlUpdateLoteSerieSetor) as ResultSetHeader[];
                            //         if( verifyLoteSerieSetor.affectedRows > 0 ){
                            //             console.log(`[V] atualizado saldo lote-serie ${codigo_sistema}, saldo: ${loteSerie.estoque} setor ${loteSerie.setor} `)
                            //         }   
                            // }else{
                            
                                const sqlInsertLoteSerieSetor = `INSERT INTO ${databaseEstoque}.lote_serie_setor SET  SETOR = ? , PRODUTO = ?, LOTE_SERIE = ?, ESTOQUE = ?  ON DUPLICATE KEY UPDATE ESTOQUE = VALUES(ESTOQUE) ;`
                                const valuesInsertLoteSerieSetor = [loteSerie.setor, loteSerie.produto, codigo_sistema, loteSerie.estoque ] 

                                const [ resultInsertLoteSerieSetor ] = await dbConn.query(sqlInsertLoteSerieSetor, valuesInsertLoteSerieSetor) as ResultSetHeader[];
                                if( resultInsertLoteSerieSetor.affectedRows > 0 ){
                                        console.log(`[V] registrado saldo: ${loteSerie.estoque} no setor: ${loteSerie.setor} para lote-serie: ${codigo_sistema}.`)
                                }   
                           // }
                    }
                
                }  
            }else{
                console.log("[!] Sem registros de lote serie setor para processar!")
            }
                

    }

    
    async  getLoteSeriesSetorRequestByUpdatedAt(lastSyncDate: Date ){
        const  updatedAt = this.dateService.formatarDataHora(lastSyncDate);
            try {
            const responseRequest = await this.api.get<responseloteSerieSetorRequest[]>(`/bulk/lote-serie-setor?data_recadastro=${updatedAt}`);
                return responseRequest.data
            } catch (error) {
            throw error      
            }
        }

  
    async getDataAfter( lastSyncDate: Date ){
      try {

            let dateSync = lastSyncDate ;
            let isNeedNewRequest = false;

            do{
              const responseRequest = await this.getLoteSeriesSetorRequestByUpdatedAt(dateSync);
                  if(responseRequest.length >= 5000){
                    console.log(` [!] array lote series  >=   5000. Será necessario novas requisicoes `);
                    // obtem a data de recadastro do ultimo item 
                      dateSync = responseRequest[ responseRequest.length -1 ].data_recadastro as any;
                        isNeedNewRequest = true;

                    }else{
                    console.log(` [!] array lote series  <   5000, nao será necessario novas requisicoes`);

                        isNeedNewRequest = false;
                    }
                    await this.processInERP(responseRequest);

            }while( isNeedNewRequest); 
        
      } catch (error) {
          console.log(error);
        throw error

      }


  }
  
      async receiveByEvent(event: LoteSerieSetorInput){
            let resultReceiveFunction = { success:  false, message: null} as {success:  boolean, message: string | null }
        const receiveLoteSerieService = new ReceiveLoteSerieService();
        try{
        
            const  databaseEstoque = `\`${ESTOQUE}\``;
          
            // executa o service de validação da serie, faz a inserção caso nao tenha sido recebida anteriormente.
            await receiveLoteSerieService.receiveLoteSerieByCode(event.lote_serie);

            const sqlLoteSeriesEnviadas = `SELECT * FROM ${MOBILE}.lotes_series_enviadas WHERE id_mobile = '${event.lote_serie}';`;
            const [ resultLoteSeriesEnviadas ] = await   dbConn.query(sqlLoteSeriesEnviadas);
            const arrLotesSeriesSetor = resultLoteSeriesEnviadas as table_enviados[];

          // faz o recebimento da serie caso nao existir registro de sincronização
          if(arrLotesSeriesSetor.length > 0 ){
            
               const { codigo_sistema } =arrLotesSeriesSetor[0];
      
               const sqlVerifyLoteSerieSetor = `SELECT * FROM ${databaseEstoque}.lote_serie_setor WHERE PRODUTO = ? AND LOTE_SERIE = ? AND SETOR = ? ;`;
                const values = [event.produto, codigo_sistema,  event.setor]
                const [verifyLoteSerieSetor] = await dbConn.query(sqlVerifyLoteSerieSetor, values);
                const arrVerifyLoteSerieSetor = verifyLoteSerieSetor as { SETOR:number, PRODUTO: number, LOTE_SERIE: string , ESTOQUE: number, id:number }[]

                  
                if(arrVerifyLoteSerieSetor.length > 0 ){

                    const sqlUpdateLoteSerieSetor =  `UPDATE ${databaseEstoque}.lote_serie_setor SET ESTOQUE = ${event.estoque} WHERE PRODUTO = '${event.produto}' AND LOTE_SERIE = '${codigo_sistema}' AND SETOR = '${event.setor}';`;
                    const [verifyLoteSerieSetor] = await dbConn.query(sqlUpdateLoteSerieSetor) as ResultSetHeader[];
                          if( verifyLoteSerieSetor.affectedRows > 0 ){
                              console.log(`[V] atualizado saldo lote-serie ${codigo_sistema}, saldo: ${event.estoque} setor ${event.setor} `)
                                resultReceiveFunction.success = true;
                           }   
                }else{
                
                    const sqlInsertLoteSerieSetor = `INSERT INTO ${databaseEstoque}.lote_serie_setor SET  SETOR = ? , PRODUTO = ?, LOTE_SERIE = ?, ESTOQUE = ?
                        ON DUPLICATE KEY UPDATE ESTOQUE = VALUES(ESTOQUE)
                    ;`
                    const valuesInsertLoteSerieSetor = [event.setor, event.produto, codigo_sistema, event.estoque ] 

                    const [ resultInsertLoteSerieSetor ] = await dbConn.query(sqlInsertLoteSerieSetor, valuesInsertLoteSerieSetor) as ResultSetHeader[];
                     if( resultInsertLoteSerieSetor.affectedRows > 0 ){
                              console.log(`[V] registrado saldo: ${event.estoque} no setor: ${event.setor} para lote-serie: ${codigo_sistema}.`)
                        resultReceiveFunction.success = true;
                     }   
                }
               
             } else{
                    resultReceiveFunction.success = false;
                    resultReceiveFunction.message = `[X] lote/serie: ${event.lote_serie}  não foi encontrado na tabela da lotes_series_enviadas`
             }

        }catch(e){
            console.log(`[X] Ocorreu um erro ao tentar processar lote-serie-setor `, e )
        }finally{
                return resultReceiveFunction;
        }
    }

    
}



 


