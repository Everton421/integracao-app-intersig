import dbConn, { MOBILE, PUBLICO } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { LoteSerieRepository } from "../lote-serie-repository.ts";
import { ReceiveLoteSerieService } from "./receive-lote-serie-service.ts";

export class ReceiveLoteSerieFactory {
    static create() {
        return new ReceiveLoteSerieService(
            new LoteSerieRepository(dbConn, PUBLICO!, MOBILE!),
            new ApiClient()
        );
    }
}
