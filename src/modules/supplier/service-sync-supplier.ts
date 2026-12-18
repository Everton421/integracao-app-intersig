import { ApiClient } from "../../services/api-client.ts";
import { type cad_forn } from "./contracts/cad_forn.ts";
import { type IInputCreateMobileSupplier, type IResponseCreateMobileSupplier } from "./contracts/supplier-mobile.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { type IRepository } from "../../contracts/IRepository.ts";

export class ServiceSyncSupplier extends BaseSyncDriver<cad_forn> {
    private api: ApiClient;

    constructor(api: ApiClient, repository: IRepository<cad_forn>) {
        super(repository);
        this.api = api;
    }

    mappingToShipping(erpSupplier: cad_forn): IInputCreateMobileSupplier {
        return {
            codigo: Number(erpSupplier.CODIGO),
            id: String(erpSupplier.CODIGO),
            celular: String(erpSupplier.TELEFONE),
            nome: String(erpSupplier.NOME_FANTASIA),
            cep: String(erpSupplier.CEP),
            endereco: String(erpSupplier.ENDERECO),
            ie: String(erpSupplier.INSCRICAO),
            numero: String(erpSupplier.NUMERO),
            cnpj: String(erpSupplier.CNPJ),
            cidade: String(erpSupplier.CIDADE),
            data_cadastro: String(erpSupplier.DATA_CADASTRO),
            data_recadastro: String(erpSupplier.DATA_RECAD),
            bairro: String(erpSupplier.BAIRRO),
            estado: String(erpSupplier.ESTADO),
            ativo: String(erpSupplier.ATIVO),
        }
    }

    async bulkSubmitRequest(data: IInputCreateMobileSupplier[]): Promise<any[]> {
        const response = await this.api.post<IResponseCreateMobileSupplier[]>("/bulk/fornecedores", data);
        return response.data
    }

    async submitRequest(erpSupplier: cad_forn) {
        const payload = this.mappingToShipping(erpSupplier);
        const response = await this.api.post<IResponseCreateMobileSupplier>("/fornecedores", payload);
        return response.data
    }

    async updateRequest(erpSupplier: cad_forn) {
        const payload = this.mappingToShipping(erpSupplier);
        const response = await this.api.put<IResponseCreateMobileSupplier>("/fornecedores", payload);
        return response.data
    }

    async deleteByCodeRequest(mobileCode: number) {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/fornecedores/${mobileCode}`);
        return response.data
    }


}
