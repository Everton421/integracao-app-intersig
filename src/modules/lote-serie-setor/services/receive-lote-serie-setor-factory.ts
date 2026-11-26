import dbConn, { ESTOQUE, MOBILE, PUBLICO } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { DateService } from "../../../utils/date.ts";
import { LoteSerieRepository } from "../../lotes-series/repository/lote-serie-repository.ts";
import { ReceiveLoteSerieService } from "../../lotes-series/service/service-receive-lote-serie.ts";
import { ReceiveLoteSerieSetor } from "./service-receive-lote-serie-setor.ts";

export class ReceiveLoteSerieSetorFactory {
    static createService (){
        return new ReceiveLoteSerieSetor (
            new ApiClient(),
            new DateService(),
            new LoteSerieRepository( dbConn, ESTOQUE!, MOBILE!, PUBLICO!),
            new ReceiveLoteSerieService(),
        ) 
    }
}   
