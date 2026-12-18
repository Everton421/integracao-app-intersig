import { ApiClient } from "../../services/api-client.ts";
import { type lotes_series } from "./contracts/lotes_series.ts";
import { type IRepository } from "../../contracts/IRepository.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";

type responseloteSerieRequest= {
   codigo: number,
   id: string | null
   produto: number,
   lote: string | null,
   serie: string | null,
   data_cadastro: string,
   data_recadastro: string
}

type payloadSendSerie = {
    codigo?:number
    id: string;
    produto: number;
    lote: string | null;
    serie: string | null;
}
 
export  class ServiceSyncLoteSerie extends BaseSyncDriver<lotes_series> { 

        private api: ApiClient;

    constructor(loteSerieRepository:IRepository<lotes_series>,  api: ApiClient ){
        super(loteSerieRepository);
        this.api=api;
    }

        mappingToShipping(lotes_serie: lotes_series){
            const  {CODIGO, PRODUTO, LOTE, SERIE, id_mobile } = lotes_serie;

            let payload:payloadSendSerie = {     
                    id: String(CODIGO),
                    codigo:CODIGO,
                    produto: Number(PRODUTO),
                    lote: LOTE ?  String(LOTE) : null,
                    serie: SERIE ? String(SERIE) : null
            }

            if(id_mobile){
                payload = { ...payload, codigo: Number(id_mobile)}
            }
            return payload;
        }

           async deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string; }> {
                const response = await this.api.delete<{ success: boolean, message: string }>(`/lotes-series/${code}`);
                return response.data
           }    
           async submitRequest(data: any): Promise<any> {
                 const payload = this.mappingToShipping(data);
                               const response = await this.api.post<responseloteSerieRequest>("/lotes-series", payload);
                               return response.data
           }
         
          async updateRequest(data: any): Promise<responseloteSerieRequest> {
                   const payload = this.mappingToShipping(data);
                               const response = await this.api.put<responseloteSerieRequest>("/lotes-series", payload);
                               return response.data
           }

           async bulkSubmitRequest(data: payloadSendSerie[]): Promise<any[]> {
                               const response = await this.api.post<responseloteSerieRequest[]>("/bulk/lotes-series", data);
                               return response.data
           }


        //    async syncDataUpdatedAt(updateAt:string){
        //        const data = await this.repository.findErpUpdatedAt(updateAt);
        //         if(data.length ) await this.bulkSubmitRequest(data);
        //    }


}