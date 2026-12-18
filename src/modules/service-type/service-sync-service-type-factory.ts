import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { ServiceTypeRepository } from "./repository-service-type.ts";
import { ServiceSyncServiceType } from "./service-sync-service-type.ts";

export class ServiceSyncServiceTypeFactory {
    static create(): ServiceSyncServiceType {
        const api = new ApiClient();
        const repository = new ServiceTypeRepository(dbConn, MOBILE, PUBLICO!);
        return new ServiceSyncServiceType(api, repository);
    }
}
