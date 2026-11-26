import dbConn, { ESTOQUE, MOBILE } from "../database/connection/database-connection.ts";
import { SectorRepository } from "../modules/sector/repository-setor.ts";
import { ServiceSendSector } from "../modules/sector/service-send-sector.ts";
import { ApiClient } from "../services/api-client.ts";

          const repository =  new SectorRepository(dbConn, MOBILE!, ESTOQUE!);
          const service = new ServiceSendSector( new ApiClient(), repository )

          const data = await repository.findSectorByCode();
          const  response  =await service.sendbulkSectors(data);

    console.log(`[!] ${response} setores enviados`)
