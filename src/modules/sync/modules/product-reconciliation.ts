import { type ChangePage, type ChangedQuery } from "../contracts/changed-page.ts";
import { type ReconciliationModule } from "../contracts/reconciliation-module.ts";
import { type ProductDataAcess } from "../../products/data-acess/product-data-acess.ts";
import { type dataProductErpForShipping } from "../../products/interfaces/data-product-erp-for-shipping.ts";
import { type ProductShippingService } from "../../products/services/product-shipping-service.ts";

export class ProductReconciliationModule implements ReconciliationModule<dataProductErpForShipping> {

    readonly tabelaOrigem = 'cad_prod';
    readonly pageSize: number;

    private dataAccess: ProductDataAcess;
    private shipping: ProductShippingService;
    private databasePublico: string;

    constructor(
        dataAccess: ProductDataAcess,
        shipping: ProductShippingService,
        databasePublico: string,
        pageSize: number = 1000
    ) {
        this.dataAccess = dataAccess;
        this.shipping = shipping;
        this.databasePublico = databasePublico;
        this.pageSize = pageSize;
    }

    findChangedSince(query: ChangedQuery): Promise<ChangePage<dataProductErpForShipping>> {
        return this.dataAccess.findChangedSince(this.databasePublico, query);
    }

    sendChunk(rows: dataProductErpForShipping[]): Promise<void> {
        return this.shipping.shippingProductChunk(rows);
    }
}
