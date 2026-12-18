import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { SupplierRepository } from "./repository-supplier.ts";
import { ServiceSyncSupplier } from "./service-sync-supplier.ts";

export class ServiceSyncSupplierFactory {
    static create(): ServiceSyncSupplier {
        const api = new ApiClient();
        const repository = new SupplierRepository(dbConn, MOBILE, PUBLICO!);
        return new ServiceSyncSupplier(api, repository);
    }
}
