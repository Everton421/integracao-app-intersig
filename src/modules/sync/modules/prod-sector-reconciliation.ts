import { type ChangedQuery, type ChangePage } from "../contracts/changed-page.ts";
import { type ReconciliationModule } from "../contracts/reconciliation-module.ts";
import { type ProdSectorDataAcess } from "../../product-sector/prod-sector-data-acess.ts";
import { type dataProdSectorErp } from "../../product-sector/interfaces/data-prod-sector-erp.ts";
import { type ProdSectorShippingService } from "../../product-sector/prod-sector-shipping-service.ts";

export class ProdSectorReconciliationModule implements ReconciliationModule<dataProdSectorErp> {

    readonly tabelaOrigem = 'prod_setor';
    readonly pageSize: number;

    private dataAccess: ProdSectorDataAcess;
    private shipping: ProdSectorShippingService;
    private databaseStock: string;

    constructor(
        dataAccess: ProdSectorDataAcess,
        shipping: ProdSectorShippingService,
        databaseStock: string,
        pageSize: number = 5000
    ) {
        this.dataAccess = dataAccess;
        this.shipping = shipping;
        this.databaseStock = databaseStock;
        this.pageSize = pageSize;
    }

    findChangedSince(query: ChangedQuery): Promise<ChangePage<dataProdSectorErp>> {
        return this.dataAccess.findChangedSince(this.databaseStock, query);
    }

    sendChunk(rows: dataProdSectorErp[]): Promise<void> {
        return this.shipping.shippingProdSectorChunk(rows);
    }
}
