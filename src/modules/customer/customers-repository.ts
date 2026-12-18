import { type ResultSetHeader } from "mysql2";
import { type IRepository } from "../../contracts/IRepository.ts";
import { type cad_clie } from "./contracts/cad_clie.ts";
import mysql from 'mysql2/promise';
import {type table_enviados } from "../../contracts/table-enviados.ts";

export class CustomerRepository implements IRepository<cad_clie> {
    private databasePublic: string
    private databaseMobile: string
    private connection:mysql.Pool

    constructor(  connection:mysql.Pool, databasePublic: string,  databaseMobile: string) {
        this.databasePublic = databasePublic;
        this.databaseMobile = databaseMobile;
        this.connection = connection;
    }



   async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const sql = `DELETE FROM ${this.databaseMobile}.clientes_enviados WHERE codigo_sistema = ? ;` 
        const params= [ idRegistro ];
        const [response] = await this.connection.query(sql, params);
        return response as ResultSetHeader
    }


    async findErpByCode(idRegistro: number): Promise<cad_clie[]> {
          let baseSql = ` select *,
                                                DATE_FORMAT(DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                                                DATE_FORMAT(DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD 
                                                from ${this.databasePublic}.cad_clie  WHERE CODIGO = ? 
                                                `  
                                                const values =[idRegistro]

                                                const [ resultVerifyClient  ] = await this.connection.query(baseSql,values);
                                                return resultVerifyClient as cad_clie[];
    }


    async findSyncedByErpCode(idRegistro: number)  {
       const sql = `SELECT * FROM ${this.databaseMobile}.clientes_enviados WHERE codigo_sistema = ?;`;
        const params=[ String(idRegistro) ];
          const  [resultVerifySendedBrand ] = await this.connection.query(sql, params);
            return resultVerifySendedBrand  as table_enviados[] ;
    }

  async  upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
               const sqlInsert =`INSERT INTO ${this.databaseMobile}.clientes_enviados SET id_mobile = ? ,  codigo_sistema = ? ON DUPLICATE KEY UPDATE codigo_sistema =  ? ;`;
                    const values = [ responseCode , idRegistro, idRegistro ];
                    const [  result ] = await this.connection.query(sqlInsert, values ) as ResultSetHeader[]; 
            return result
    }


    async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number; }[]): Promise<ResultSetHeader[] | void> {
                 const params = [];
                    const values = [];
    
                        for(const i of data ){
                            params.push(" ( ? , ? ) ");
                            values.push(i.mobileCode, i.erpCode);
                        }
                  const sqlInsert = `INSERT INTO ${this.databaseMobile}.clientes_enviados (id_mobile, codigo_sistema) VALUES
                   ${params.join(', ')}
                    ON DUPLICATE KEY UPDATE     
                        id_mobile = VALUES(id_mobile),
                        codigo_sistema= VALUES (codigo_sistema)
                   `;
    
                const [  result  ] = await this.connection.query(sqlInsert, values);
                    return result as ResultSetHeader[]
        }
    
       async findAll(): Promise<cad_clie[]> {
            const sql = `SELECT * FROM ${this.databasePublic}.cad_clie;`;
                const [  result  ] = await this.connection.query(sql );
                return result as cad_clie[]
        }
    
    
        async findErpUpdatedAt(updatedAt: string): Promise<cad_clie[]> {
                    const sql = `SELECT * FROM ${this.databasePublic}.cad_clie WHERE DATA_RECAD > ? ;`;
                const [  result  ] = await this.connection.query(sql , [ updatedAt]);
                return result as cad_clie[]
        }

}