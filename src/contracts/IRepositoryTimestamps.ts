import { type ResultSetHeader } from "mysql2";

export type sync_timestamps = {
    id:number 
    ultimo_envio: string;
}

export interface IRepositoryTimesTamps  { 
    /*** obtem o registro de ultima sincronização feita  */
    getLastSync(): Promise<sync_timestamps[]>

    /** insere/atualiza registro com ID: 1  */
    upInsert():Promise<ResultSetHeader>

    /** Registra o ultimo_envio padrao com id = 1, data ultimo envio ='2000-01-01 00:00:00' caso o registro nao exista */
    insertIfNotExistsDefaultTimesTamps():Promise<ResultSetHeader>
}

