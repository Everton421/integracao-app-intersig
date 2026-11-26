import dbConn, { ESTOQUE, MOBILE } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { LoteSerieSectorRepository } from "../repository/lote-serie-setor-respository.ts";
import { LoteSerieSetorShipping } from "./lote-serie-setor-shipping.ts";


export  class LoteSerieSectorFactory {
     static createLoteSerieShopping(){
        return new LoteSerieSetorShipping(
            new LoteSerieSectorRepository(dbConn, ESTOQUE!, MOBILE!),
            new ApiClient(),
        )
     }
}