import dbConn, { ESTOQUE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ProdSectorDataAcess } from "../product-sector/prod-sector-data-acess.ts";
import { ProdSectorFactory } from "../product-sector/prod-sector-factory.ts";
import { ProductDataAcess } from "../products/data-acess/product-data-acess.ts";
import { ProductShippingFactory } from "../products/services/product-shipping-factory.ts";
import { type ReconciliationModule } from "./contracts/reconciliation-module.ts";
import { ProdSectorReconciliationModule } from "./modules/prod-sector-reconciliation.ts";
import { ProductReconciliationModule } from "./modules/product-reconciliation.ts";

export function buildReconciliationModules(): ReconciliationModule[] {
    return [
        new ProductReconciliationModule(
            new ProductDataAcess(dbConn),
            ProductShippingFactory.createProductShipping(),
            String(PUBLICO)
        ),
        new ProdSectorReconciliationModule(
            new ProdSectorDataAcess(dbConn, ESTOQUE),
            ProdSectorFactory.createProdSectorShippingService(),
            String(ESTOQUE)
        ),
    ];
}
