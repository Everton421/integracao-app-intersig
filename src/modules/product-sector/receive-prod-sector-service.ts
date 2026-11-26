import dbConn, { ESTOQUE } from "../../database/connection/database-connection.ts";
import { ProdSectorDataAcess } from "./prod-sector-data-acess.ts";
import { type message_prod_setor } from "./interfaces/message-prod-setor.ts";

export class ReceiveProdSector{


    static async recebiveByEvent (event:message_prod_setor ): Promise<{success:boolean, message:string | null }>{
      const prodSectorDataAcess = new ProdSectorDataAcess(dbConn, ESTOQUE);
    
        try {
               const resultUpdateProdSector = await prodSectorDataAcess.updateProdSector({
                    estoque: Number(event.estoque),
                    local1_produto: event.local1_produto,
                    local2_produto: event.local2_produto,
                    local3_produto: event.local3_produto,
                    local4_produto: event.local4_produto,
                    local_produto:event.local_produto,
                    produto: event.produto,
                    setor: event.setor
                })
                
                return { success: true, message:''};
        } catch (error) {
            console.log(error)
                return { success: false, message:String(error)};
        }                 

    }
}