import dbConn, { ESTOQUE, MOBILE } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { SectorRepository } from "./repository-setor.ts";
import { ServiceSyncSector } from "./service-sync-sector.ts";

export class ServiceSyncSectorFactory {
    static create(): ServiceSyncSector {
        const api = new ApiClient();
        const repository = new SectorRepository(dbConn, MOBILE, ESTOQUE!);
        return new ServiceSyncSector(api, repository);
    }
}
