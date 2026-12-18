import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type cad_forn } from "./contracts/cad_forn.ts";
import dbConn, { PUBLICO } from "../../database/connection/database-connection.ts";

export async function getSupplier(codigo?: number) {
    let sql = `SELECT 
                    f.*,
                    DATE_FORMAT(f.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                    DATE_FORMAT(f.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                    FROM ${PUBLICO}.cad_forn f`
    let complement = `;`;
    if (codigo && codigo != undefined) {
        complement = ` WHERE f.CODIGO = ${codigo};`;
    }
    const finalSql = sql + complement;
    const [result] = await dbConn.query(finalSql);
    return result as cad_forn[];
}

export class SupplierRepository implements IRepository<cad_forn> {
    private connection: mysql.Pool;
    private mobileDatabase: string;
    private publicDatabase: string;

    constructor(connection: mysql.Pool, mobileDatabase: string, publicDatabase: string) {
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.publicDatabase = publicDatabase;
    }

    async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
        const sql = `SELECT * FROM ${this.mobileDatabase}.fornecedores_enviados WHERE codigo_sistema = ?;`;
        const [result] = await this.connection.query(sql, [String(idRegistro)]);
        return result as table_enviados[];
    }

    async findErpByCode(idRegistro: number): Promise<cad_forn[]> {
        const sql = `SELECT 
                        f.*,
                        DATE_FORMAT(f.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                        DATE_FORMAT(f.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                        FROM ${this.publicDatabase}.cad_forn f
                        WHERE f.CODIGO = ?;`;
        const [result] = await this.connection.query(sql, [idRegistro]);
        return result as cad_forn[];
    }

    async findAll(): Promise<cad_forn[]> {
        const sql = `SELECT 
                        f.*,
                        DATE_FORMAT(f.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                        DATE_FORMAT(f.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                        FROM ${this.publicDatabase}.cad_forn f;`;
        const [result] = await this.connection.query(sql);
        return result as cad_forn[];
    }

    async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.fornecedores_enviados WHERE codigo_sistema = ?;`,
            [idRegistro]
        ) as ResultSetHeader[];
        return result
    }

    async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.fornecedores_enviados (id_mobile, codigo_sistema) VALUES (?, ?)
                                ON DUPLICATE KEY UPDATE  id_mobile = VALUES(id_mobile),  codigo_sistema = VALUES(codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, [responseCode, idRegistro]) as ResultSetHeader[];
        return result;
    }

    async findErpUpdatedAt(updatedAt: string): Promise<cad_forn[]> {
        const sql = `SELECT 
                        f.*,
                        DATE_FORMAT(f.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO,
                        DATE_FORMAT(f.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD
                        FROM ${this.publicDatabase}.cad_forn f
                        WHERE f.DATA_RECAD > ?;`;
        const [result] = await this.connection.query(sql, [updatedAt]);
        return result as cad_forn[];
    }

    async bulkUpInsertSynced(data: { mobileCode: number, erpCode: number }[]): Promise<ResultSetHeader[] | void> {
        if (data.length === 0) return;
        const params: string[] = [];
        const values: number[] = [];
        for (const i of data) {
            params.push(" ( ? , ? ) ");
            values.push(i.mobileCode, i.erpCode);
        }
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.fornecedores_enviados (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, values);
        return result as ResultSetHeader[]
    }
}
