import dbConn, { ESTOQUE, MOBILE, PUBLICO } from "../../../database/connection/database-connection.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { DateService } from "../../../utils/date.ts";
import { LoteSerieRepository } from "../../lotes-series/lote-serie-repository.ts";
import { LoteSerieSectorRepository } from "../lote-serie-setor-respository.ts";
import { ReceiveLoteSerieService } from "../../lotes-series/services/receive-lote-serie-service.ts";
import { ReceiveLoteSerieSetor } from "./service-receive-lote-serie-setor.ts";

export class ReceiveLoteSerieSetorFactory {
    static createService() {
        const loteSerieRepository = new LoteSerieRepository(dbConn, PUBLICO!, MOBILE!);
        return new ReceiveLoteSerieSetor(
            new ApiClient(),
            new DateService(),
            loteSerieRepository,
            new LoteSerieSectorRepository(dbConn, ESTOQUE!, MOBILE!),
            new ReceiveLoteSerieService(loteSerieRepository, new ApiClient()),
        );
    }
}
