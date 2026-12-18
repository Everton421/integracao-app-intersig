import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type IRepository } from '../../contracts/IRepository.ts';
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type cad_pgru } from "./contracts/cad_pgru.ts";

 

export class CategoryRepository implements IRepository<cad_pgru> {

    private connection: mysql.Pool;
    private mobileDatabase: string;
    private publicDatabase: string;

    constructor(connection: mysql.Pool, mobileDatabase: string, publicDatabase: string) {
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.publicDatabase = publicDatabase;
    }

    async deleteSyncedByErpCode(code: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.categorias_enviadas WHERE codigo_sistema = ?;`,
            [code]
        ) as ResultSetHeader[];
        return result
    }

    async findErpByCode(code?: number): Promise<cad_pgru[]> {
        let sql = ` select 
                    g.*,
                    DATE_FORMAT(g.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                    DATE_FORMAT(g.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                    from ${this.publicDatabase}.cad_pgru g`

        if (code !== undefined) {
            sql += ` WHERE g.CODIGO = ?;`;
            const [result] = await this.connection.query(sql, [code]);
            return result as cad_pgru[];
        }

        const [result] = await this.connection.query(sql);
        return result as cad_pgru[];
    }

    async upInsertSynced(mobileCode: number, erpCode: number): Promise<ResultSetHeader> {
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.categorias_enviadas SET id_mobile = ?, codigo_sistema = ? ON DUPLICATE KEY UPDATE codigo_sistema = ?;`;
        const [result] = await this.connection.query(sqlInsert, [mobileCode, erpCode, erpCode]) as ResultSetHeader[];
        return result
    }

    async findSyncedByErpCode(code: number): Promise<table_enviados[]> {
        const [result] = await this.connection.query(
            `SELECT * FROM ${this.mobileDatabase}.categorias_enviadas WHERE codigo_sistema = ?;`,
            [String(code)]
        );
        return result as table_enviados[];
    }



    

   async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number; }[]): Promise<ResultSetHeader[] | void> {
             const params = [];
                const values = [];

                    for(const i of data ){
                        params.push(" ( ? , ? ) ");
                        values.push(i.mobileCode, i.erpCode);
                    }
              const sqlInsert = `INSERT INTO ${this.mobileDatabase}.categorias_enviadas (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE     
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)
               `;

            const [  result  ] = await this.connection.query(sqlInsert, values);
                return result as ResultSetHeader[]
    }

   async findAll(): Promise<cad_pgru[]> {
        const sql = `SELECT * FROM ${this.publicDatabase}.cad_pgru;`;
            const [  result  ] = await this.connection.query(sql );
            return result as cad_pgru[]
    }


    async findErpUpdatedAt(updatedAt: string): Promise<cad_pgru[]> {
                const sql = ` 
                    SELECT 
                        g.*,
                        DATE_FORMAT(g.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                        DATE_FORMAT(g.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                    from ${this.publicDatabase}.cad_pgru g
                WHERE g.DATA_RECAD > ? ;`;

            const [  result  ] = await this.connection.query(sql , [ updatedAt]);
            return result as cad_pgru[]
    }
}
