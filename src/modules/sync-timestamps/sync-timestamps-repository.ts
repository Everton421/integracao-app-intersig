import mysql, { type ResultSetHeader } from 'mysql2/promise'
import type { IRepositoryTimesTamps, sync_timestamps } from '../../contracts/IRepositoryTimestamps.ts';

export class SyncTimestampsRepository implements IRepositoryTimesTamps  { 
        private connection: mysql.Pool;
        private databaseMobile: string;

    constructor( connection: mysql.Pool,databaseMobile: string ){
        this.connection = connection;
        this.databaseMobile = databaseMobile;
    }

    async getLastSync(): Promise<sync_timestamps[]> {
            const sql = `SELECT id, DATE_FORMAT( ultimo_envio,'%Y-%m-%d %H:%i:%s') AS ultimo_envio  FROM ${this.databaseMobile}.sync_timestamps WHERE id = 1;`;

            const [ result ] = await this.connection.query(sql);
                    return result as sync_timestamps[];
    }

   async upInsert(): Promise<ResultSetHeader> {
            const sql = ` INSERT INTO ${this.databaseMobile}.sync_timestamps SET
               id = 1, ultimo_envio = NOW()
                ON DUPLICATE KEY UPDATE ultimo_envio = NOW();
            `
            const [ result ] = await this.connection.query(sql) as ResultSetHeader[];
                return result
    }

    async insertIfNotExistsDefaultTimesTamps(): Promise<ResultSetHeader> {
             const sql = ` INSERT IGNORE INTO ${this.databaseMobile}.sync_timestamps SET
                ultimo_envio =  '2000-01-01 00:00:00', id = 1;`
            const [ result ] = await this.connection.query(sql) as ResultSetHeader[];
                return result
    }

}