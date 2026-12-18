import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type cad_pmar } from "./contracts/cad_pmar.ts";

export class  BrandRepository implements  IRepository<cad_pmar>{ 

    private connection: mysql.Pool;
    private mobileDatabase:string;
    private publicDatabase:string;
    
    constructor(connection: mysql.Pool, mobileDatabase:string,publicDatabase:string ){
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.publicDatabase = publicDatabase;
    }
     
 
    async deleteSyncedByErpCode( code:number): Promise<mysql.ResultSetHeader> {
          const [ result] = await this.connection.query(`DELETE FROM ${this.mobileDatabase}.marcas_enviadas WHERE codigo_sistema = ${code};`) as ResultSetHeader[];
        return result
    }



    async findErpByCode(code?: number): Promise<cad_pmar[]> {
             let sql = ` select 
                                                pm.*,
                                                DATE_FORMAT(pm.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                                                DATE_FORMAT(pm.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD 
                                                from ${this.publicDatabase}.cad_pmar pm
                                                `
                                                let complemnt = ` ;`; 
                                                if(code  && code != undefined ){
                                                    complemnt = ` WHERE
                                                    pm.CODIGO = ${code} ;` 
                                                    }

                                                        const finalSql = sql+ complemnt;

                                          const [ resultPmar ] = await this.connection.query(finalSql) 
                                                 return resultPmar as cad_pmar[] ;
    }

   
    async upInsertSynced(mobileCode:number, erpCode:number): Promise<mysql.ResultSetHeader> {
                  const sqlInsert =`INSERT INTO ${this.mobileDatabase}.marcas_enviadas SET id_mobile = ? ,  codigo_sistema = ? ON DUPLICATE KEY UPDATE codigo_sistema =  ? ;`;
                    const values = [ mobileCode , erpCode, erpCode ];
                    const [  result ] = await this.connection.query(sqlInsert, values ) as ResultSetHeader[]; 
            return result
    }

  
    async findSyncedByErpCode(code: number): Promise<table_enviados[]> {
        const sql = `SELECT * FROM ${this.mobileDatabase}.marcas_enviadas WHERE codigo_sistema = ?;`;
        const params=[ String(code) ];
          const  [resultVerifySendedBrand ] = await this.connection.query(sql, params);
            return resultVerifySendedBrand  as table_enviados[]   ;
    }

   async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number; }[]): Promise<ResultSetHeader[] | void> {
             const params = [];
                const values = [];

                    for(const i of data ){
                        params.push(" ( ? , ? ) ");
                        values.push(i.mobileCode,Number(i.erpCode));
                    }
              const sqlInsert = `INSERT INTO ${this.mobileDatabase}.marcas_enviadas (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE     
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)
               `;

            const [  result  ] = await this.connection.query(sqlInsert, values);
                return result as ResultSetHeader[]
    }

   async findAll(): Promise<cad_pmar[]> {
        const sql = `SELECT * FROM ${this.publicDatabase}.cad_pmar;`;
            const [  result  ] = await this.connection.query(sql );
            return result as cad_pmar[]
    }


    async findErpUpdatedAt(updatedAt: string): Promise<cad_pmar[]> {
                const sql = `SELECT * FROM ${this.publicDatabase}.cad_pmar WHERE DATA_RECAD > ? ;`;
            const [  result  ] = await this.connection.query(sql , [ updatedAt]);
            return result as cad_pmar[]
    }
}