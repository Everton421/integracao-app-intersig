import { type IRepository } from "../../../contracts/IRepository.ts";
import { type table_enviados } from "../../../contracts/table-enviados.ts";
import { delay } from "../../../utils/delay.ts";

 

   interface IReceiveDataService< T = any >  {
        
        getByIdRequest(id: any): Promise< T >;

        getupdatedAtRequest( updatedAt: string ): Promise< T & { data_recadastro: string }[]>;
        
        syncDataUpdatedAt(updatedAt: string ): Promise<{ success: boolean; message: string }>;

            /**
             * Recebe o dados do mobile e retorno as informações para inserir no sistema.
             * @param dataMobile Dados do mobile.
             */
        mappingDataforErp(dataMobile: T ): T ;
    } 

    

   export  abstract class BaseReceiveDriver< T > implements IReceiveDataService< T >{
            
        protected repository: IRepository<table_enviados>;
        constructor( repository: IRepository<table_enviados>  ){
            this.repository =  repository;
        }

        abstract getByIdRequest(id: any): Promise<T>  
        abstract getupdatedAtRequest(updatedAt: string): Promise<T & { data_recadastro: string }[]>  
        abstract mappingDataforErp(dataMobile: T): T;
        abstract  serviceProcessDataInErp(dataForProcessInERP: any ): Promise<T>;

                

       async syncDataUpdatedAt<T>(updatedAt: string, LIMIT_CHUNK:number = 1000 ): Promise<{ success: boolean; message: string; }> {
                 let dateSync: Date | string = updatedAt;
                   
                   let hasMorePages = false;
                   do{

                        const dataRquest = await this.getupdatedAtRequest(updatedAt);
                        hasMorePages = dataRquest.length >= LIMIT_CHUNK;

                        if(hasMorePages ){
                            dateSync = dataRquest[dataRquest.length - 1].data_recadastro;
                            
                            await this.serviceProcessDataInErp()
                        }

                   }while(hasMorePages);

 
        }

   }


