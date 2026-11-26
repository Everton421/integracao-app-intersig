import { type Pool, type ResultSetHeader } from "mysql2/promise";
import { MOBILE } from "../../../database/connection/database-connection.ts";
import { syncWatermarkTableSql } from "../../../database/structure/sync-watermark-table.ts";
import { type SyncWatermark } from "../contracts/sync-watermark.ts";

const SELECT_COLUMNS = `
    id,
    tabela_origem,
    DATE_FORMAT(ultimo_sucesso_em, '%Y-%m-%d %H:%i:%s.%f') AS ultimo_sucesso_em,
    DATE_FORMAT(ultima_tentativa_em, '%Y-%m-%d %H:%i:%s.%f') AS ultima_tentativa_em,
    DATE_FORMAT(ultima_falha_em, '%Y-%m-%d %H:%i:%s.%f') AS ultima_falha_em,
    status,
    tentativas,
    ultimo_erro,
    DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s.%f') AS created_at,
    DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s.%f') AS updated_at
`;

export class SyncWatermarkRepository {

    private connection: Pool;
    private ensureTablePromise?: Promise<void>;

    constructor(connection: Pool) {
        this.connection = connection;
    }

    private async ensureTable(): Promise<void> {
        if (!this.ensureTablePromise) {
            this.ensureTablePromise = this.connection
                .query(syncWatermarkTableSql(MOBILE))
                .then(() => undefined)
                .catch((error) => {
                    this.ensureTablePromise = undefined;
                    throw error;
                });
        }
        await this.ensureTablePromise;
    }

    async findAll(): Promise<SyncWatermark[]> {
        await this.ensureTable();
        const sql = `SELECT ${SELECT_COLUMNS} FROM ${MOBILE}.sync_watermark ORDER BY tabela_origem ASC;`;
        const [rows] = await this.connection.query(sql);
        return rows as SyncWatermark[];
    }

    async findByTable(tabelaOrigem: string): Promise<SyncWatermark | null> {
        await this.ensureTable();
        const sql = `SELECT ${SELECT_COLUMNS} FROM ${MOBILE}.sync_watermark WHERE tabela_origem = ? LIMIT 1;`;
        const [rows] = await this.connection.query(sql, [tabelaOrigem]);
        const result = rows as SyncWatermark[];
        return result.length > 0 ? result[0] : null;
    }

    async findOrCreate(tabelaOrigem: string): Promise<SyncWatermark> {
        await this.ensureTable();
        const sql = `INSERT IGNORE INTO ${MOBILE}.sync_watermark (tabela_origem, status) VALUES (?, 'PENDENTE');`;
        await this.connection.query(sql, [tabelaOrigem]);

        const watermark = await this.findByTable(tabelaOrigem);
        if (!watermark) {
            throw new Error(`[sync] Não foi possível criar watermark para a tabela ${tabelaOrigem}.`);
        }
        return watermark;
    }

    async markAttempt(tabelaOrigem: string): Promise<void> {
        await this.ensureTable();
        const sql = `UPDATE ${MOBILE}.sync_watermark
                        SET status = 'EM_ANDAMENTO',
                            ultima_tentativa_em = NOW(3)
                      WHERE tabela_origem = ?;`;
        await this.connection.query(sql, [tabelaOrigem]);
    }

    async markSuccess(tabelaOrigem: string, ate: string): Promise<void> {
        await this.ensureTable();
        const sql = `UPDATE ${MOBILE}.sync_watermark
                        SET ultimo_sucesso_em = GREATEST(COALESCE(ultimo_sucesso_em, '1970-01-01 00:00:00.000'), ?),
                            status = 'OK',
                            tentativas = 0,
                            ultimo_erro = NULL
                      WHERE tabela_origem = ?;`;
        await this.connection.query(sql, [ate, tabelaOrigem]);
    }

    async markFailure(tabelaOrigem: string, erro: string): Promise<void> {
        await this.ensureTable();
        const sql = `UPDATE ${MOBILE}.sync_watermark
                        SET status = 'FALHA',
                            ultima_falha_em = NOW(3),
                            tentativas = tentativas + 1,
                            ultimo_erro = ?
                      WHERE tabela_origem = ?;`;
        await this.connection.query(sql, [erro, tabelaOrigem]);
    }

    async releaseStaleInProgress(): Promise<number> {
        await this.ensureTable();
        const sql = `UPDATE ${MOBILE}.sync_watermark
                        SET status = 'FALHA',
                            ultima_falha_em = NOW(3),
                            ultimo_erro = 'Execução interrompida (crash/restart).'
                      WHERE status = 'EM_ANDAMENTO';`;
        const [result] = await this.connection.query(sql);
        return (result as ResultSetHeader).affectedRows;
    }
}
