import { type ResultSetHeader } from "mysql2";
import {type table_enviados } from "./table-enviados.ts";

export interface IRepository<TErpType>  { 
    
   
   
   /** Busca os dados do item registrado na tabela de enviados pelo codigo do ERP */
    findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]>;
    

    /** Busca os itens que possuem registro de sincronização
     * .OBS: Consulta incluindo JOIN na tabela de cadastro com a tabela de itens enviados 
     */

    /** Busca os itens que possuem registro de sincronização
     * .OBS: Consulta incluindo JOIN na tabela de cadastro com a tabela de itens enviados 
     * @param idsMobile IDS vindo do mobile
     */
    findSyncedIn?(idsMobile:number[]):Promise<table_enviados[]>;

    
    /**Consulta os itens no erp pelo codigo*/
    findErpByCode(idRegistro: number): Promise<TErpType[]>;
    
   /*** Busca todos os registros do ERP */    
    findAll():Promise<TErpType[]>;


    /**Exclui o registro de envio do item da tabela de enviados */
    deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader>;

    
    /** Insere/Atualiza um item na tabela ed enviados */
    upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader>;



    /** - Consulta os dados atravez da data de recadastro do ERP 
     * - Ex.:   ( data_recad ) > "2026-12-01" 
     * - Obtem os itens alterados após "2026-12-01".
     */
    findErpUpdatedAt(updatedAt: string): Promise<TErpType[]>

//    findErpUpdatedAt

    /**Insere dados na tabela de enviados de forma massiva */
    bulkUpInsertSynced(data:{ mobileCode:number, erpCode:number }[]): Promise<ResultSetHeader[] | void > 
   
    /**
     * Busca na tabela de enviados pelo id vindo do mobile.
     * @param idMobile ID vindo do mobile
     */
    findSyncedByIdMobile( idMobile:number ) :Promise<TErpType[]>;

}
