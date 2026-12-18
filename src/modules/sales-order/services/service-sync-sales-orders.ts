import { type event } from "../../../contracts/event.ts";
import { type table_enviados } from "../../../contracts/table-enviados.ts";
import dbConn, { MOBILE, VENDAS } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { LogsRepository } from "../../logs-integration/logs-repository.ts";
import { OrderMapper } from "../mappers/order-mapper.ts";
 
type responseOrder = {
        id:string
        codigo?:number
        id_externo?:string
        status:string
}

type responseOrders = {
        results : responseOrder[];
}

export class ServiceSyncSalesOrder {
        static async syncData ( event: event ){
                const api = new ApiClient();

                const origin = process.env.API_ORIGIN_NAME || 'erp_integration';

                const [arrVerifyOrder] = await dbConn.query(`SELECT * FROM ${MOBILE}.pedidos WHERE codigo_sistema = ${event.id_registro};`)
                const verifyOrder = arrVerifyOrder as table_enviados[];

                const objOrderToSend =  await OrderMapper.mapping(event.id_registro);

                let resultFunction = { success: false, message: '' };

                if (verifyOrder.length > 0) {
                        if (objOrderToSend !== undefined) {
                                try {

                                        const result = await api.post<responseOrders>("/pedidos", [objOrderToSend], {
                                                headers: {
                                                        source: origin
                                                }
                                        }
                                        )

                                        if (result.status === 200 || result.status === 201) {
                                                const resultId = result.data.results[0].codigo;
                                                resultFunction.success = true
                                        }
                                } catch (e:any) {
                                         await LogsRepository.registerLogs(
                                                 { 
                                                 json_payload: JSON.stringify(objOrderToSend), 
                                                  detalhes_erro: String(e.response),
                                                  id_message: event.id_message || '',
                                                  tabela_origem: event.tabela_origem,
                                                  status: 'erro',
                                                  id_registro: event.id_registro || 0,
                                                   tipo_evento: event.tipo_evento       
                                                 }
                                          )
                                        console.log(e)
                                        resultFunction.success = false;
                                        resultFunction.message = String(e);
                                }
                        }

                } else {

                        if (objOrderToSend !== undefined) {
                                try {

                                        const result = await api.post<responseOrders>("/pedidos", [objOrderToSend],
                                                {
                                                        headers: {
                                                                source: origin
                                                        }
                                                }
                                        )
                                        if (result.status === 200 || result.status === 201) {
                                                const resultId = result.data.results[0].codigo;

                                                const SQL = `INSERT INTO ${MOBILE}.pedidos SET id_mobile = ? , codigo_sistema = ?  
                                                        ON DUPLICATE KEY UPDATE   id_mobile = ? , codigo_sistema = ?
                                                ;`;
                                                const values = [resultId, event.id_registro, resultId, event.id_registro ]
                                                await dbConn.query(SQL, values)
                                                resultFunction.success = true;
                                        }
                                } catch (e: any) {
                                            await LogsRepository.registerLogs(
                                                 { 
                                                 json_payload: JSON.stringify(objOrderToSend), 
                                                  detalhes_erro: String(e.response),
                                                  id_message: event.id_message || '',
                                                  tabela_origem: event.tabela_origem,
                                                  status: 'erro',
                                                  id_registro: event.id_registro || 0,
                                                   tipo_evento: event.tipo_evento       
      
                                                 }
                                                   )

                                        console.log(e.response)
                                        resultFunction.success = false;
                                        resultFunction.message = String(e);

                                }
                        }

                        // enviar como novo 
                }
                return resultFunction
        } 

        static async syncDataUpdatedAt( updatedAt: string ){
                 const sql = ` SELECT  CODIGO from ${VENDAS}.cad_orca  WHERE DATA_RECAD > ? ;`;
                const [rows] = await dbConn.query(sql, [updatedAt]) ;
                
                const codesOrders = rows as { CODIGO: number }[];
                const api = new ApiClient();
                
                 const   ordersMapped    = await Promise.all(  codesOrders.map( async (code)=>{
                           const objOrderToSend =  await OrderMapper.mapping( code.CODIGO );
                            return objOrderToSend 
                        }))

                        if(ordersMapped && ordersMapped.length ){
                                   const resultRequest = await api.post<responseOrders>("/pedidos", ordersMapped  )
                                   if (resultRequest.status === 200 || resultRequest.status === 201) {


                                         for(const result of resultRequest.data.results ){
                                                const SQL = `INSERT INTO ${MOBILE}.pedidos SET id_mobile = ? , codigo_sistema = ?  
                                                        ON DUPLICATE KEY UPDATE   id_mobile = VALUES(id_mobile) , codigo_sistema = VALUES(codigo_sistema);`;

                                                const values = [ result.codigo, result.id_externo ]
                                                await dbConn.query(SQL, values)
                                         }

                                      }
                          }
        }


}