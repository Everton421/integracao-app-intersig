import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type cad_serv } from "./contracts/cad_serv.ts";
import dbConn, { PUBLICO } from "../../database/connection/database-connection.ts";

export async function getService(codigo?: number) {
    let sql = `SELECT 
                    cs.*,
                    DATE_FORMAT(cs.DATA_CADASTRO, '%Y-%m-%d %H:%i:%s') AS DATA_CADASTRO
                    FROM ${PUBLICO}.cad_serv cs`
    let complement = `;`;
    if (codigo && codigo != undefined) {
        complement = ` WHERE cs.CODIGO = ${codigo};`;
    }
    const finalSql = sql + complement;
    const [result] = await dbConn.query(finalSql);
    return result as cad_serv[];
}

export class ServiceRepository implements IRepository<cad_serv> {
    private connection: mysql.Pool;
    private mobileDatabase: string;
    private publicDatabase: string;

    constructor(connection: mysql.Pool, mobileDatabase: string, publicDatabase: string) {
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.publicDatabase = publicDatabase;
    }

    async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
        const sql = `SELECT * FROM ${this.mobileDatabase}.servicos_enviados WHERE codigo_sistema = ?;`;
        const [result] = await this.connection.query(sql, [String(idRegistro)]);
        return result as table_enviados[];
    }

    async findErpByCode(idRegistro: number): Promise<cad_serv[]> {
        const sql = `SELECT 
                        cs.*,
                        DATE_FORMAT(cs.DATA_CADASTRO, '%Y-%m-%d %H:%i:%s') AS DATA_CADASTRO
                        FROM ${this.publicDatabase}.cad_serv cs
                        WHERE cs.CODIGO = ?;`;
        const [result] = await this.connection.query(sql, [idRegistro]);
        return result as cad_serv[];
    }

    async findAll(): Promise<cad_serv[]> {
        const sql = `SELECT 
                        cs.*,
                        DATE_FORMAT(cs.DATA_CADASTRO, '%Y-%m-%d %H:%i:%s') AS DATA_CADASTRO
                        FROM ${this.publicDatabase}.cad_serv cs;`;
        const [result] = await this.connection.query(sql);
        return result as cad_serv[];
    }

    async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.servicos_enviados WHERE codigo_sistema = ?;`,
            [idRegistro]
        ) as ResultSetHeader[];
        return result
    }

    async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.servicos_enviados (id_mobile, codigo_sistema) VALUES (?, ?)
                                ON DUPLICATE KEY UPDATE  id_mobile = VALUES(id_mobile),  codigo_sistema = VALUES(codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, [responseCode, idRegistro]) as ResultSetHeader[];
        return result;
    }

    async findErpUpdatedAt(updatedAt: string): Promise<cad_serv[]> {
        const sql = `SELECT 
                        cs.*,
                        DATE_FORMAT(cs.DATA_CADASTRO, '%Y-%m-%d %H:%i:%s') AS DATA_CADASTRO
                        FROM ${this.publicDatabase}.cad_serv cs
                        WHERE cs.DATA_CADASTRO > ?;`;
        const [result] = await this.connection.query(sql, [updatedAt]);
        return result as cad_serv[];
    }

    async bulkUpInsertSynced(data: { mobileCode: number, erpCode: number }[]): Promise<ResultSetHeader[] | void> {
        if (data.length === 0) return;
        const params: string[] = [];
        const values: number[] = [];
        for (const i of data) {
            params.push(" ( ? , ? ) ");
            values.push(i.mobileCode, i.erpCode);
        }
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.servicos_enviados (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, values);
        return result as ResultSetHeader[]
    }
}
