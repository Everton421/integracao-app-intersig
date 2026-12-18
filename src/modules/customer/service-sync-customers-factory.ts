import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { CustomerRepository } from "./customers-repository.ts";
import { ServiceSyncCustomers } from "./service-sync-customers.ts";

 

export class ServiceSyncCustomerFactory {

    static create(): ServiceSyncCustomers{
        const api = new ApiClient();
        const repository = new CustomerRepository(dbConn, PUBLICO,MOBILE);
        return new  ServiceSyncCustomers(api, repository);
    }
     
}