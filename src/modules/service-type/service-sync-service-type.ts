import { ApiClient } from "../../services/api-client.ts";
import { type tipos_os } from "./contracts/tipos_os.ts";
import { type IInputCreateMobileServiceType, type IResponseCreateMobileServiceType } from "./contracts/service-type-mobile.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { type IRepository } from "../../contracts/IRepository.ts";
import { type event } from "../../contracts/event.ts";

export class ServiceSyncServiceType extends BaseSyncDriver<tipos_os> {
    private api: ApiClient;

    constructor(api: ApiClient, repository: IRepository<tipos_os>) {
        super(repository);
        this.api = api;
    }

    mappingToShipping(erpServiceType: tipos_os): IInputCreateMobileServiceType {
        return {
            codigo: Number(erpServiceType.CODIGO),
            id: String(erpServiceType.CODIGO),
            descricao: String(erpServiceType.DESCRICAO),
            data_cadastro: String(erpServiceType.updated_at),
            data_recadastro: String(erpServiceType.updated_at),
        }
    }

    async bulkSubmitRequest(data: any[]): Promise<any[]> {
        const payload = data.map((i) => this.mappingToShipping(i));
        const response = await this.api.post<IResponseCreateMobileServiceType[]>("/bulk/tipo_os", payload);
        return response.data
    }

    async submitRequest(erpServiceType: tipos_os) {
        const payload = this.mappingToShipping(erpServiceType);
        const response = await this.api.post<IResponseCreateMobileServiceType>("/tipo_os", payload);
        return response.data
    }

    async updateRequest(erpServiceType: tipos_os) {
        const payload = this.mappingToShipping(erpServiceType);
        const response = await this.api.put<IResponseCreateMobileServiceType>("/tipo_os", payload);
        return response.data
    }

    async deleteByCodeRequest(mobileCode: number) {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/tipo_os/${mobileCode}`);
        return response.data
    }

    override async syncDataByEvent(event: event) {
        if (event.tipo_evento === 'DELETE') {
            return { success: true, message: `[X] DELETE ignorado para tipo de os[ERP] ${event.id_registro}.` };
        }
        return super.syncDataByEvent(event);
    }
}
