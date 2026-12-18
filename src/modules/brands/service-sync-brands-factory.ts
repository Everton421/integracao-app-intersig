import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { BrandRepository } from "./repository-brand.ts";
import { ServiceSyncbrand } from "./service-sync-brands-.ts";

export class ServiceSyncBrandFactory {
    static create(): ServiceSyncbrand {
        const api = new ApiClient();
        const repository = new BrandRepository(dbConn, MOBILE, PUBLICO!);

        return new ServiceSyncbrand(api, repository);
    }
}
