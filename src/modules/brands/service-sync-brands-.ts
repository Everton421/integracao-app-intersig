import { ApiClient } from "../../services/api-client.ts";
import { type cad_pmar } from "./contracts/cad_pmar.ts";
import { type IInputCreateMobileBrand, type IResponseCreateMobileBrand } from "./contracts/marcas-mobile.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { type IRepository } from "../../contracts/IRepository.ts";


export class ServiceSyncbrand extends BaseSyncDriver<cad_pmar> {

        private api: ApiClient;

        constructor(api: ApiClient, repository: IRepository<cad_pmar>) {
                super(repository);
                this.api = api;
        }

        mappingToShipping(erpBrand: cad_pmar): IInputCreateMobileBrand {
                return {
                        ativo: 'S',
                        codigo: erpBrand.CODIGO,
                        descricao: String(erpBrand.DESCRICAO) ,
                        id: String(erpBrand.CODIGO)
                }
        }
         async  bulkSubmitRequest(data: IInputCreateMobileBrand[]): Promise<any[]> {
                        const reponseCreatebrand = await this.api.post<IResponseCreateMobileBrand[]>("/bulk/marcas", data);
                        return reponseCreatebrand.data
        }


        async submitRequest(erpbrand: cad_pmar) {
                try {
                        const payload = this.mappingToShipping(erpbrand);
                        const reponseCreatebrand = await this.api.post<IResponseCreateMobileBrand>("/marcas", payload);
                        return reponseCreatebrand.data
                } catch (error) {
                        throw error;
                }
        }
        async updateRequest(erpbrand: cad_pmar) {
                try {
                        const payload = this.mappingToShipping(erpbrand);
                        const reponseUpdatebrand = await this.api.put<IResponseCreateMobileBrand>("/marcas", payload);
                        return reponseUpdatebrand.data
                } catch (error) {
                        throw error;
                }
        }
        async deleteByCodeRequest(mobileCode: number) {
                try {
                        const reponseUpdatebrand = await this.api.delete<{ success: boolean, message: string }>(`/marcas/${mobileCode}`);
                        return reponseUpdatebrand.data
                } catch (error) {
                        throw error;
                }
        }

   


}