import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { CategoryRepository } from "./repository-category.ts";
import { ServiceSyncCategories } from "./service-sync-categories.ts";

export class ServiceSyncCategoryFactory {
    static create(): ServiceSyncCategories {
        const api = new ApiClient();
        const repository = new CategoryRepository(dbConn, MOBILE, PUBLICO!);

        return new ServiceSyncCategories(api, repository);
    }
}
