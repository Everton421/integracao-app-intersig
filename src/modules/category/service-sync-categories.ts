import { ApiClient } from "../../services/api-client.ts";
import { type cad_pgru } from "./contracts/cad_pgru.ts";
import { type IInputCreateMobileCategory, type IResponseCreateMobileCategory } from "./contracts/categorias-mobile.ts";
import { type IRepository } from "../../contracts/IRepository.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";

export class ServiceSyncCategories extends BaseSyncDriver<cad_pgru> {
    private api: ApiClient;

    constructor(api: ApiClient, repository: IRepository<cad_pgru>) {
        super(repository);
        this.api = api;
    }

    mappingToShipping(erpCategory: cad_pgru): IInputCreateMobileCategory {
        return {
            ativo: erpCategory.ATIVO || 'S',
            codigo: erpCategory.CODIGO,
            descricao: erpCategory.NOME,
            id: String(erpCategory.CODIGO)
        }
    }

    async submitRequest(erpCategory: cad_pgru) {
        const payload = this.mappingToShipping(erpCategory);
        const response = await this.api.post<IResponseCreateMobileCategory>("/categorias", payload);
        return response.data
    }

    async updateRequest(erpCategory: cad_pgru) {
        const payload = this.mappingToShipping(erpCategory);
        const response = await this.api.put<IResponseCreateMobileCategory>("/categorias", payload);
        return response.data
    }

    async deleteByCodeRequest(mobileCode: number) {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/categorias/${mobileCode}`);
        return response.data
    }

    async bulkSubmitRequest(data: IInputCreateMobileCategory[]): Promise<IResponseCreateMobileCategory[]> {
        const response = await this.api.post<IResponseCreateMobileCategory[]>("/bulk/categorias", data);
        return response.data
    }
}
