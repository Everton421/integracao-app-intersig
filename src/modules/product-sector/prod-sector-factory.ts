import dbConn, { ESTOQUE, MOBILE } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { ProdSectorDataAcess } from "./prod-sector-data-acess.ts";
import { ProdSectorShippingService } from "./prod-sector-shipping-service.ts";
import { MappingProdSectorShipping } from "./mapping-prod-sector-shipping.ts";
import { ProductShippingFactory } from "../products/services/product-shipping-factory.ts";
import { ProductDataAcess } from "../products/data-acess/product-data-acess.ts";

export class ProdSectorFactory{

   static createProdSectorShippingService(){
        const productShippingService = ProductShippingFactory.createProductShipping();
        const productDataAcess = new ProductDataAcess(dbConn, process.env.PUBLICO!, String(MOBILE));

        return new ProdSectorShippingService(
                new ProdSectorDataAcess(dbConn, ESTOQUE),
                productShippingService,
                productDataAcess,
                String(ESTOQUE),
                String(MOBILE),
                new MappingProdSectorShipping(),
                new ApiClient() 
            );
    }

}