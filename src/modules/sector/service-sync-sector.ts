import { ApiClient } from "../../services/api-client.ts";
import { type setores } from "./contracts/setores.ts";
import { type IInputCreateMobileSector, type IResponseCreateMobileSector } from "./contracts/setor-mobile.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { type IRepository } from "../../contracts/IRepository.ts";
import { type event } from "../../contracts/event.ts";

export class ServiceSyncSector extends BaseSyncDriver<setores> {
    private api: ApiClient;

    constructor(api: ApiClient, repository: IRepository<setores>) {
        super(repository);
        this.api = api;
    }

    mappingToShipping(sector: setores): IInputCreateMobileSector {
        return {
            codigo: sector.CODIGO,
            data_cadastro: sector.DATA_CADASTRO,
            descricao: sector.NOME,
            id: String(sector.CODIGO)
        }
    }

    async bulkSubmitRequest(data: IInputCreateMobileSector[]): Promise<any[]> {
        const response = await this.api.post<IResponseCreateMobileSector[]>("/bulk/setores", data);
        return response.data
    }

    async submitRequest(erpSector: setores) {
        const payload = this.mappingToShipping(erpSector);
        const response = await this.api.post<IResponseCreateMobileSector>("/setores", payload);
        return response.data
    }

    async updateRequest(erpSector: setores) {
        const payload = this.mappingToShipping(erpSector);
        const response = await this.api.put<IResponseCreateMobileSector>("/setores", payload);
        return response.data
    }

    async deleteByCodeRequest(mobileCode: number) {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/setores/${mobileCode}`);
        return response.data
    }

    override async syncDataByEvent(event: event) {
        if (event.tipo_evento === 'DELETE') {
            return { success: true, message: `[X] DELETE ignorado para setor[ERP] ${event.id_registro}.` };
        }
        return super.syncDataByEvent(event);
    }
}
