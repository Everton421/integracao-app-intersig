import { ProdSectorFactory } from "../modules/product-sector/prod-sector-factory.ts";


        const service = ProdSectorFactory.createProdSectorShippingService();

        await service.bulkShippingProdSector()