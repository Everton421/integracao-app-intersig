import dbConn, { ESTOQUE, MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { LoteSerieRepository } from "./lote-serie-repository.ts";
import { ServiceSyncLoteSerie } from "./service-sync-lote-serie.ts";

 
export class ServiceSyncLoteSerieFactory{

    static create(){
        return new ServiceSyncLoteSerie(
            new LoteSerieRepository(dbConn, PUBLICO!, MOBILE! ),
            new ApiClient()
        )
    }
}