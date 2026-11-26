import { LoteSerieSectorFactory } from "../modules/lote-serie-setor/services/lote-serie-sector-factory.ts";

    const service = LoteSerieSectorFactory.createLoteSerieShopping();
    
    await service.bulkSyncLoteSerieSector();
