import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type tipos_os } from "./contracts/tipos_os.ts";
import dbConn, { PUBLICO } from "../../database/connection/database-connection.ts";

export async function getServiceType(codigo?: number) {
    let sql = `SELECT 
                    t.* 
                    FROM ${PUBLICO}.tipos_os t`
    let complement = `;`;
    if (codigo && codigo != undefined) {
        complement = ` WHERE t.CODIGO = ${codigo};`;
    }
    const finalSql = sql + complement;
    const [result] = await dbConn.query(finalSql);
    return result as tipos_os[];
}

export class ServiceTypeRepository implements IRepository<tipos_os> {
    private connection: mysql.Pool;
    private mobileDatabase: string;
    private publicDatabase: string;

    constructor(connection: mysql.Pool, mobileDatabase: string, publicDatabase: string) {
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.publicDatabase = publicDatabase;
    }

    async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
        const sql = `SELECT * FROM ${this.mobileDatabase}.tiposos_enviadas WHERE codigo_sistema = ?;`;
        const [result] = await this.connection.query(sql, [String(idRegistro)]);
        return result as table_enviados[];
    }

    async findErpByCode(idRegistro: number): Promise<tipos_os[]> {
        const sql = `SELECT t.* FROM ${this.publicDatabase}.tipos_os t WHERE t.CODIGO = ?;`;
        const [result] = await this.connection.query(sql, [idRegistro]);
        return result as tipos_os[];
    }

    async findAll(): Promise<tipos_os[]> {
        const sql = `SELECT t.* FROM ${this.publicDatabase}.tipos_os t;`;
        const [result] = await this.connection.query(sql);
        return result as tipos_os[];
    }

    async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.tiposos_enviadas WHERE codigo_sistema = ?;`,
            [idRegistro]
        ) as ResultSetHeader[];
        return result
    }

    async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.tiposos_enviadas (id_mobile, codigo_sistema) VALUES (?, ?)
                                ON DUPLICATE KEY UPDATE  id_mobile = VALUES(id_mobile),  codigo_sistema = VALUES(codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, [responseCode, idRegistro]) as ResultSetHeader[];
        return result;
    }

    async findErpUpdatedAt(updatedAt: string): Promise<tipos_os[]> {
        const sql = `SELECT t.* FROM ${this.publicDatabase}.tipos_os t WHERE t.updated_at > ?;`;
        const [result] = await this.connection.query(sql, [updatedAt]);
        return result as tipos_os[];
    }

    async bulkUpInsertSynced(data: { mobileCode: number, erpCode: number }[]): Promise<ResultSetHeader[] | void> {
        if (data.length === 0) return;
        const params: string[] = [];
        const values: number[] = [];
        for (const i of data) {
            params.push(" ( ? , ? ) ");
            values.push(i.mobileCode, i.erpCode);
        }
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.tiposos_enviadas (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, values);
        return result as ResultSetHeader[]
    }
}
