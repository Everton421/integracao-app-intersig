import test from 'node:test'
import { ServiceSyncBrandFactory } from '../service-sync-brands-factory.ts';
 

test('ServiceSyncbrand.syncDataByEvent', async (t) => {
     try {
          const serviceSyncBrandFactory = ServiceSyncBrandFactory.create();
            await serviceSyncBrandFactory.syncDatabulkOperation();
     } catch (error) {
            console.log(error)
     }
  

});
