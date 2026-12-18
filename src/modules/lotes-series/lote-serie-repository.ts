import { type IRepository } from "../../contracts/IRepository.ts";
import { type table_enviados } from "../../contracts/table-enviados.ts";
import { type lotes_series } from "./contracts/lotes_series.ts";
import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type EventLoteSerie } from "./contracts/event-lote-serie.ts";


export class LoteSerieRepository implements IRepository<lotes_series> {

        private databasePublic: string
        private databaseMobile: string
        private connection: mysql.Pool

        constructor(connection: mysql.Pool, databasePublic: string, databaseMobile: string) {
                this.databasePublic = databasePublic;
                this.databaseMobile = databaseMobile;
                this.connection = connection;
        }

        async deleteSyncedByErpCode(idRegistro: number): Promise<mysql.ResultSetHeader> {
                const sql = `DELETE FROM ${this.databaseMobile}.lotes_series_enviadas WHERE codigo_sistema = ? ;`
                const [response] = await this.connection.query(sql, [idRegistro]);
                return response as ResultSetHeader
        }

        async findErpByCode(idRegistro: number): Promise<lotes_series[]> {
                const sql = `SELECT 
                    ls.*,
                        lse.id_mobile
                    FROM ${this.databasePublic}.lotes_series ls
                     LEFT JOIN ${this.databaseMobile}.lotes_series_enviadas lse on lse.codigo_sistema = ls.CODIGO
                     WHERE ls.CODIGO = ?;`;
                const [result] = await this.connection.query(sql, [idRegistro]);
                return result as lotes_series[];
        }

        async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
                const sql = `SELECT * FROM ${this.databaseMobile}.lotes_series_enviadas WHERE codigo_sistema = ? ;`
                const [resultVerifySended] = await this.connection.query(sql, [idRegistro]);

                return resultVerifySended as table_enviados[]
        }

        async findSyncedByMobileCode(idMobile: number): Promise<table_enviados[]> {
                const sql = `SELECT * FROM ${this.databaseMobile}.lotes_series_enviadas WHERE id_mobile = ? ;`
                const [result] = await this.connection.query(sql, [idMobile]);
                return result as table_enviados[]
        }

        async findSyncedIn(idsMobile: number[]): Promise<table_enviados[]> {
                if (!idsMobile.length) return [];
                const sql = `SELECT * FROM ${this.databaseMobile}.lotes_series_enviadas WHERE id_mobile IN (?);`
                const [result] = await this.connection.query(sql, [idsMobile]);
                return result as table_enviados[]
        }


        async findErpUpdatedAt(updatedAt: string): Promise<lotes_series[]> {
                const sql = `SELECT ls.* FROM ${this.databasePublic}.lotes_series ls
                WHERE ls.DATA_RECAD > ? 
            `;
                const [result] = await this.connection.query(sql, updatedAt);
                return result as lotes_series[];
        }

        async upInsertSynced(responseCode: any, idRegistro: number): Promise<mysql.ResultSetHeader> {

                const sqlInsert = `INSERT INTO ${this.databaseMobile}.lotes_series_enviadas SET id_mobile = ? ,  codigo_sistema = ? ON DUPLICATE KEY UPDATE codigo_sistema =  ? ;`;
                const values = [responseCode, idRegistro, idRegistro];
                const [result] = await this.connection.query(sqlInsert, values) as ResultSetHeader[];
                return result

        }

        async bulkUpInsert(data: { mobileCode: number; erpCode: number; }[]): Promise<mysql.ResultSetHeader[] | void> {
                const params = [];
                const values = [];

                for (const i of data) {
                        params.push(" ( ? , ? ) ");
                        values.push(i.mobileCode, i.erpCode);
                }
                const sqlInsert = `INSERT INTO ${this.databaseMobile}.lotes_series_enviadas (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE     
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)
               `;

                const [result] = await this.connection.query(sqlInsert, values);
                return result as ResultSetHeader[]

        }

        async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number; }[]): Promise<ResultSetHeader[] | void> {
                return this.bulkUpInsert(data);
        }

        async findAll(): Promise<lotes_series[]> {
                const sql = `SELECT * FROM ${this.databasePublic}.lotes_series;`;
                const [result] = await this.connection.query(sql);
                return result as lotes_series[]
        }

        async upsertFromMobile(payload: EventLoteSerie): Promise<number> {
                const sql = `INSERT INTO ${this.databasePublic}.lotes_series SET PRODUTO = ?, LOTE = ?, SERIE = ?, FORNECEDOR = 0, DATA_FABRIC = '0000-00-00', DATA_VALID = '0000-00-00';`;
                const [result] = await this.connection.query(sql, [payload.produto, payload.lote, payload.serie]) as ResultSetHeader[];
                return Number(result.insertId);
        }

        async updateErpByCode(erpCode: number, payload: EventLoteSerie): Promise<void> {
                const sql = `UPDATE ${this.databasePublic}.lotes_series SET PRODUTO = ?, LOTE = ?, SERIE = ? WHERE CODIGO = ?;`;
                await this.connection.query(sql, [payload.produto, payload.lote, payload.serie, erpCode]);
        }
}