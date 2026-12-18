import { ApiClient } from "../../services/api-client.ts";
import { type cad_serv } from "./contracts/cad_serv.ts";
import { type IInputCreateMobileService, type IResponseCreateMobileService } from "./contracts/servico-mobile.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { type IRepository } from "../../contracts/IRepository.ts";
import { type event } from "../../contracts/event.ts";
import { delay } from "../../utils/delay.ts";

export class ServiceSyncService extends BaseSyncDriver<cad_serv> {
    private api: ApiClient;

    constructor(api: ApiClient, repository: IRepository<cad_serv>) {
        super(repository);
        this.api = api;
    }

    mappingToShipping(erpService: cad_serv): IInputCreateMobileService {
        return {
            codigo: Number(erpService.CODIGO),
            id: String(erpService.CODIGO),
            descricao: String(erpService.DESCRICAO),
            valor: Number(erpService.VALOR),
            aplicacao: String(erpService.APLICACAO),
            tipo_serv: Number(erpService.TIPO_SERV),
            data_cadastro: String(erpService.DATA_CADASTRO),
            data_recadastro: String(erpService.updated_at ?? erpService.DATA_CADASTRO),
        }
    }

    async bulkSubmitRequest(data: IInputCreateMobileService[]): Promise<any[]> {
        const response = await this.api.post<IResponseCreateMobileService[]>("/bulk/servicos", data);
        return response.data
    }

    async submitRequest(erpService: cad_serv) {
        const payload = this.mappingToShipping(erpService);
        const response = await this.api.post<IResponseCreateMobileService>("/servicos", payload);
        return response.data
    }

    async updateRequest(erpService: cad_serv) {
        const payload = this.mappingToShipping(erpService);
        const response = await this.api.put<IResponseCreateMobileService>("/servicos", payload);
        return response.data
    }

    async deleteByCodeRequest(mobileCode: number) {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/servicos/${mobileCode}`);
        return response.data
    }

    override async syncDataByEvent(event: event) {
        if (event.tipo_evento === 'DELETE') {
            return { success: true, message: `[X] DELETE ignorado para servico[ERP] ${event.id_registro}.` };
        }
        return super.syncDataByEvent(event);
    }


    //  async bulkShippingServicesUpdatedAt(updatedAt: string) {
    //         const dataProductErp = await this.repository.findErpUpdatedAt(updatedAt);
    //         const CHUNK_SIZE = 1000;
    //         let acumulator = 0;
    
    //         console.log(`[!] Encontrado ${dataProductErp.length} de registros de serviços.`)
    
    //         for (let i = 0; i < dataProductErp.length; i += CHUNK_SIZE) {
    //             const chunk = dataProductErp.slice(i, i + CHUNK_SIZE);
    //             await this.bulkSubmitRequest(chunk);
    
    //             acumulator += chunk.length;
    //             await delay(1000, `[V] Enviando ${acumulator} de ${dataProductErp.length}...`)
    //         }
    //     }

}
