import { isAxiosError } from "axios";
import { type event } from "../../../contracts/event.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { delay } from "../../../utils/delay.ts";
import { type lotes_series } from "../contracts/lotes_series.ts";
import { LoteSerieRepository } from "../repository/lote-serie-repository.ts";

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

 
export  class LoteSerieShipping { 
        private loteSerieRepository:LoteSerieRepository
        private api: ApiClient;

    constructor(loteSerieRepository:LoteSerieRepository,  api: ApiClient ){
        this.loteSerieRepository=loteSerieRepository;
        this.api=api;
    }

    private mappingToShipping(lotes_serie: lotes_series){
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

    async shippingByEvent(event: event){
        const origin = process.env.API_ORIGIN_NAME || 'erp_integration';

            try {
                const   [dataloteSerie] = await this.loteSerieRepository.findByCode(event.id_registro);
                if(dataloteSerie){

                    const  dataToShipping = this.mappingToShipping(dataloteSerie);
                const response = await this.api.post<responseloteSerieRequest>("/lotes-series", dataToShipping,
                        {
                            headers: {
                                source: origin
                            }
                        }
                    );
                    if(response.status == 200 || response.status == 201 ){
                            const { codigo  } =response.data;
                        await this.loteSerieRepository.bulkUpInsert([ { erpCode: Number(dataloteSerie.CODIGO), mobileCode: codigo }]);
                    } 

                    return { succes:true, message:'OK', data: response.data };
                }else{
                    return { succes: false, message:`lote serie id: ${event.id_registro} não foi encontrada`, data:null };
 
                }

            } catch (error) {
                    throw error;
         }
    }

    async bulkShippingLoteSerie(){
        try {

            const dataloteSerie = await this.loteSerieRepository.findAll();
                const CHUNK_SIZE = 5000;
                let acumulator = 0;

            console.log(`[!] Encontrado ${dataloteSerie.length} de registros no lote_serie.`)
                        const dataShippedToInsert:{ mobileCode:number, erpCode:number }[] = [];

                    for(let i = 0; i < dataloteSerie.length; i +=CHUNK_SIZE ){
                        const chunk = dataloteSerie.slice(i, i + CHUNK_SIZE);
                        const payload = chunk.map( ( i )=>{
                            return this.mappingToShipping(i);
                        })

                        acumulator += chunk.length;
                        await delay(1000, `[V] Enviando ${acumulator} de ${dataloteSerie.length}...`)
                    
                         const response = await this.api.post<responseloteSerieRequest[]>("/bulk/lotes-series", payload);

                        for(const loteSerieShipped of response.data){
                            dataShippedToInsert.push( { erpCode: Number(loteSerieShipped.id) , mobileCode: loteSerieShipped.codigo })
                        }

                    }

                const CHUNK_SIZE_LOCAL_INSERT = 5000;

                    for( let i =0; i < dataShippedToInsert.length; i +=CHUNK_SIZE_LOCAL_INSERT){
                          const chunk = dataShippedToInsert.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                        await this.loteSerieRepository.bulkUpInsert(chunk)
                    }
               
        } catch (error) {
                throw error
        }
    }

    async bulkShippingLoteSerieUpdatedAt(updatedAt: string){
        try {
            const dataloteSerie = await this.loteSerieRepository.findUpdatedAt(updatedAt);
                const CHUNK_SIZE = 5000;
                let acumulator = 0;

            console.log(`[!] Encontrado ${dataloteSerie.length} de registros no lote_serie.`)
                            const dataShippedToInsert:{ mobileCode:number, erpCode:number }[] = [];

                    for(let i = 0; i < dataloteSerie.length; i +=CHUNK_SIZE ){
                        const chunk = dataloteSerie.slice(i, i + CHUNK_SIZE);
                        const payload = chunk.map( ( i )=>{
                            return this.mappingToShipping(i);
                        })

                        acumulator += chunk.length;
                        await delay(1000, `[V] Enviando ${acumulator} de ${dataloteSerie.length}...`)
                    
                        const response =  await this.api.post<responseloteSerieRequest[]>("/bulk/lotes-series", payload);

                        for(const loteSerieShipped of response.data){
                            dataShippedToInsert.push( { erpCode: Number(loteSerieShipped.id) , mobileCode: loteSerieShipped.codigo })
                        }
                    }

                    
                const CHUNK_SIZE_LOCAL_INSERT = 5000;

                    for( let i =0; i < dataShippedToInsert.length; i +=CHUNK_SIZE_LOCAL_INSERT){
                          const chunk = dataShippedToInsert.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                        await this.loteSerieRepository.bulkUpInsert(chunk)
                    }

               
        } catch (error) {
            if( isAxiosError(error)){
                console.log(error.response?.data)
            }
                throw error
        }
    }

}