// reconciliation-service.ts
import { LoteSerieSectorFactory } from '../modules/lote-serie-setor/services/lote-serie-sector-factory.ts';
import { LoteSerieShoppingFactory } from '../modules/lotes-series/service/lote-serie-shipping-factory.ts';
import { ProdSectorFactory } from '../modules/product-sector/prod-sector-factory.ts';
import { ProductShippingFactory } from '../modules/products/services/product-shipping-factory.ts';
import { DateService } from '../utils/date.ts';
import { CheckpointService } from './checkpoint-service.ts';


export class ReconciliationErpService{

    static async sendDataAfter(lastSyncDate: Date): Promise<void>{
        const dateService = new DateService();
        const hj = dateService.formatarDataHora(lastSyncDate);
        const ProdSectorShippingService = ProdSectorFactory.createProdSectorShippingService();
        const productShipping = ProductShippingFactory.createProductShipping();
        const loteSerieShopping =  LoteSerieShoppingFactory.createShipping();
        const loteSerieSectorShipping =  LoteSerieSectorFactory.createLoteSerieShopping();

      await productShipping.bulkShippingProductUpdatedAt(hj);
      await ProdSectorShippingService.bulkShippingProdSectorUpdatedAt(hj);
      await loteSerieShopping.bulkShippingLoteSerieUpdatedAt(hj)
      await loteSerieSectorShipping.bulkSyncLoteSerieSectorUpdatedAt(hj)

    await CheckpointService.setLastSync(new Date());
    console.log(`[RECONCILIAÇÃO] Reconciliação concluída com sucesso.`);

  }

 
  
}