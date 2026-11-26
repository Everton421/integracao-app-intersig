import test from "node:test";
import { ServiceSendSector } from "../service-send-sector.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { SectorRepository } from "../repository-setor.ts";
import dbConn, { ESTOQUE, MOBILE } from "../../../database/connection/database-connection.ts";
import assert from "node:assert";

test('service-send-sector', async (t) => {
            const repository =  new SectorRepository(dbConn, MOBILE!, ESTOQUE!);

            const service = new ServiceSendSector(
                new ApiClient(), repository
            )


    await t.test("teste envio de 1 setor", async () => {
        try {
       
            const data = await repository.findSectorIn([1])
            const  response  =await service.sendSector(data[0]);
                assert.equal(response.codigo, 1, "setor retornado com codigo diferente do esperado!")
        } catch (error) {
                console.log(error);
        }
        
    })

  await t.test("teste envio de varios setores", async () => {
        try {
            const data = await repository.findSectorIn([2, 3, 8 ])
            const  response  =await service.sendbulkSectors(data);
                assert.equal(response,  3, "quantidade de itens retornado é diferente do esperado!")
        } catch (error) {
                console.log(error);
        }
    })


})

