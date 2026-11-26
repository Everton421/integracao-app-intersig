import { ApiClient } from "../../services/api-client.ts";
import { type setores } from "./contracts/setores.ts";
import { type ISectorRepository } from "./repository-setor.ts";


type reponseSectorCreated =  {
    codigo:  number,
    id: string,
    data_cadastro:  string ,
    data_recadastro:  string ,
    descricao:  string ,
    ativo:  string 
  }

  type payloadToCreateSector = {
        codigo: number;
        data_cadastro: string;
        descricao: string;
        id: string;
  }


export class  ServiceSendSector{
     
      private api: ApiClient
      private origin = process.env.API_ORIGIN_NAME || 'erp_integration';
      private sectorRepository: ISectorRepository
    

    constructor( api: ApiClient,sectorRepository: ISectorRepository ){
            this.api = api;
        this.sectorRepository=sectorRepository;  

    }
    
    private mapping(sector: setores ): payloadToCreateSector{
        return{
              codigo: sector.CODIGO ,
               data_cadastro: sector.DATA_CADASTRO,
                descricao: sector.NOME, 
              id: String(sector.CODIGO)  
        }
    }

    async sendSector(sector: setores ){
        const { CODIGO }= sector;

            const payload = this.mapping(sector);

            try {
                const response = await this.api.post<reponseSectorCreated>("/setores", payload,
                        {
                            headers: {  source: this.origin  }  
                         }
                    )
                    const { codigo  } =response.data;
                    
                        await this.sectorRepository.insertEnviados({ erpCode:CODIGO , mobileCode: codigo})     
                        return response.data
            } catch (error) {
                throw error
            }
    }

     async sendbulkSectors(sectors: setores[]){
            const CHUNK_SIZE = 5000;
                let acumulator = 0;
                const dataShippedToInsert:{ mobileCode:number, erpCode:number }[] = [];
            let sectorsShipped=0;

            for( let i = 0; i < sectors.length; i+= CHUNK_SIZE){
                const chunk = sectors.slice(i, i + CHUNK_SIZE);
                    const payload = chunk.map(( s )=> this.mapping(s)); 
                    acumulator += chunk.length;

                    // enviar para api 
                    const responseCreateSectors = await this.api.post<reponseSectorCreated[]>("/bulk/setores", payload);
                    if(responseCreateSectors.data.length){
                        
                        for(const sectorCreated of responseCreateSectors.data){
                            dataShippedToInsert.push({erpCode: Number(sectorCreated.id), mobileCode: sectorCreated.codigo});
                        }
                        sectorsShipped+= responseCreateSectors.data.length;

                }

             const CHUNK_SIZE_LOCAL_INSERT = 5000;
              for( let i =0; i < dataShippedToInsert.length; i +=CHUNK_SIZE_LOCAL_INSERT){
                          const chunk = dataShippedToInsert.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                        await this.sectorRepository.bulkUpInsertEnviados(chunk)
             }
             return sectorsShipped;
     }   
}
}