import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { ServiceRepository } from "./repository-service.ts";
import { ServiceSyncService } from "./service-sync-service.ts";

export class ServiceSyncServiceFactory {
    static create(): ServiceSyncService {
        const api = new ApiClient();
        const repository = new ServiceRepository(dbConn, MOBILE, PUBLICO!);
        return new ServiceSyncService(api, repository);
    }
}
