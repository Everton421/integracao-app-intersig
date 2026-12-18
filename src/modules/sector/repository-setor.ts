import mysql, { type ResultSetHeader } from 'mysql2/promise'
import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type setores } from "./contracts/setores.ts";

export class SectorRepository implements IRepository<setores> {
    private connection: mysql.Pool
    private mobileDatabase: string
    private stockDatabase: string

    constructor(connection: mysql.Pool, mobileDatabase: string, stockDatabase: string) {
        this.connection = connection;
        this.mobileDatabase = mobileDatabase;
        this.stockDatabase = stockDatabase;
    }

    async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
        const sql = `SELECT * FROM ${this.mobileDatabase}.setores_enviados WHERE codigo_sistema = ?;`;
        const [result] = await this.connection.query(sql, [String(idRegistro)]);
        return result as table_enviados[];
    }

    async findErpByCode(idRegistro: number): Promise<setores[]> {
        const sql = `SELECT 
                        s.*,
                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                        FROM ${this.stockDatabase}.setores s
                        WHERE s.CODIGO = ?;`;
        const [result] = await this.connection.query(sql, [idRegistro]);
        return result as setores[];
    }

    async findAll(): Promise<setores[]> {
        const sql = `SELECT 
                        s.*,
                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                        FROM ${this.stockDatabase}.setores s;`;
        const [result] = await this.connection.query(sql);
        return result as setores[];
    }

    async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.setores_enviados WHERE codigo_sistema = ?;`,
            [idRegistro]
        ) as ResultSetHeader[];
        return result
    }

    async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.setores_enviados (id_mobile, codigo_sistema) VALUES (?, ?)
                                ON DUPLICATE KEY UPDATE  id_mobile = VALUES(id_mobile),  codigo_sistema = VALUES(codigo_sistema)`;
        const [result] = await this.connection.query(sqlInsert, [responseCode, idRegistro]) as ResultSetHeader[];
        return result;
    }

    async findErpUpdatedAt(updatedAt: string): Promise<setores[]> {
        const sql = `SELECT 
                        s.*,
                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                        FROM ${this.stockDatabase}.setores s
                        WHERE s.DATA_CADASTRO > ?;`;
        const [result] = await this.connection.query(sql, [updatedAt]);
        return result as setores[];
    }

    async bulkUpInsertSynced(data: { mobileCode: number, erpCode: number }[]): Promise<ResultSetHeader[] | void> {
        if (data.length === 0) return;
        const params: string[] = [];
        const values: number[] = [];

        for (const i of data) {
            params.push(" ( ? , ? ) ");
            values.push(i.mobileCode, i.erpCode);
        }
        const sqlInsert = `INSERT INTO ${this.mobileDatabase}.setores_enviados (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)
               `;

        const [result] = await this.connection.query(sqlInsert, values);
        return result as ResultSetHeader[]
    }

    async findSectorIn(codigos: number[]): Promise<setores[]> {
        const sql = `SELECT 
                        s.*,
                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                        FROM ${this.stockDatabase}.setores s
                        WHERE s.CODIGO IN ( ? )`;
        const [result] = await this.connection.query(sql, [codigos]);
        return result as setores[]
    }
}
