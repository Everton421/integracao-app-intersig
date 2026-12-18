// reconciliation-service.ts
import { ServiceSyncBrandFactory } from '../modules/brands/service-sync-brands-factory.ts';
import { ServiceSyncCategoryFactory } from '../modules/category/service-sync-categories-factory.ts';
import { ServiceSyncCustomerFactory } from '../modules/customer/service-sync-customers-factory.ts';
import { LoteSerieSectorFactory } from '../modules/lote-serie-setor/services/lote-serie-sector-factory.ts';
import { ServiceSyncLoteSerieFactory } from '../modules/lotes-series/service-sync-lote-serie-factory.ts';
 
import { ProdSectorFactory } from '../modules/product-sector/prod-sector-factory.ts';
import { ProductShippingFactory } from '../modules/products/services/product-shipping-factory.ts';
import { ServiceSendPurchaseOrder } from '../modules/purchase-order/service-send-purchase-order.ts';
import { ServiceSyncSalesOrder } from '../modules/sales-order/services/service-sync-sales-orders.ts';
import { ServiceSyncServiceFactory } from '../modules/service/service-sync-service-factory.ts';
import { ServiceSyncSupplierFactory } from '../modules/supplier/service-sync-supplier-factory.ts';
import { VehicleShippingFactory } from '../modules/vehicles/vehicle-shipping-factory.ts';
import { DateService } from '../utils/date.ts';


export class ReconciliationErpService{

    static async sendDataAfter(lastSyncDate: Date): Promise<void>{

        const dateService = new DateService();
        const lastSyncDateFormated = dateService.formatarDataHora(lastSyncDate);

        const syncProductSector = ProdSectorFactory.createProdSectorShippingService();
        const syncProducts = ProductShippingFactory.createProductShipping();
        const syncLoteSerie =  ServiceSyncLoteSerieFactory.create();
        const syncLotesSeriesSector =  LoteSerieSectorFactory.createLoteSerieShopping();
        const serviceSyncService = ServiceSyncServiceFactory.create();
        const serviceSyncBrand = ServiceSyncBrandFactory.create();
        const serviceSyncCategory = ServiceSyncCategoryFactory.create();
        const syncVehicle = VehicleShippingFactory.create();
        const syncCustomer =  ServiceSyncCustomerFactory.create();
        const syncSupliers = ServiceSyncSupplierFactory.create();

      // envio dos produtos
      await syncProducts.bulkShippingProductUpdatedAt(lastSyncDateFormated);
      
      //envio dos produtos nos setores
      await syncProductSector.bulkShippingProdSectorUpdatedAt(lastSyncDateFormated);
     
      // envio dos cadastros das lotes series
      await syncLoteSerie.syncDataUpdatedAt!(lastSyncDateFormated, 'lotes series')
      
      // envio de setores
      await syncLotesSeriesSector.bulkSyncLoteSerieSectorUpdatedAt(lastSyncDateFormated)
      
      //envio de servicos
      await serviceSyncService.syncDataUpdatedAt!(lastSyncDateFormated, 'serviços')
      
      // envio de marcas
      await serviceSyncBrand.syncDataUpdatedAt!(lastSyncDateFormated, 'marcas');
      
      //envido de categorias
      await serviceSyncCategory.syncDataUpdatedAt!(lastSyncDateFormated, 'grupos')
      
      // envio de VEICULOS
      await syncVehicle.syncDataUpdatedAt!( lastSyncDateFormated,'veiculos', 1000);

      // envio de pedidos de venda
      await ServiceSyncSalesOrder.syncDataUpdatedAt(lastSyncDateFormated);
      
      // envio de ordem de compra
      await ServiceSendPurchaseOrder.syncDataUpdatedAt(lastSyncDateFormated);

      // envio de clientes
      await syncCustomer.syncDataUpdatedAt!(lastSyncDateFormated, 'clientes', 1000 );
    
      // envio de fornecedores
      await syncSupliers.syncDataUpdatedAt!(lastSyncDateFormated, 'fornecedores', 1000 );


      console.log(`[RECONCILIAÇÃO] Reconciliação concluída com sucesso.`);

  }

 
  
}