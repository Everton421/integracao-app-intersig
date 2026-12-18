import { type event } from "./event.ts";

export interface ISyncService<TerpType = any > {
     submitRequest(data: TerpType): Promise<any>
     updateRequest(data: TerpType): Promise<any>
     deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string }>;
     /**
      * Sincroniza as informações com base no evento.
      * @param event 
      */
     syncDataByEvent(event: event): Promise<{ success: boolean; message: string }>;

 

     /**
      * Função inteligente, divide os blocos antes de enviar. 
      * @param CHUNK_SIZE Valor padrao: 5000
      */
     syncDatabulkOperation?( moduleName?:string, CHUNK_SIZE? :number): Promise<void>

}