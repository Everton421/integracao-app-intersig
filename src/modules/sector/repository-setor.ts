import { type setores } from "./contracts/setores.ts";
import mysql, { type ResultSetHeader } from 'mysql2/promise'



export interface ISectorRepository {
    /**codigo opcional, se informado busca o registro correspondente */
    findSectorByCode(codigo?: number | undefined): Promise<setores[]>
    insertEnviados(data: { mobileCode: number; erpCode: number; }): Promise<mysql.ResultSetHeader>
    findSectorByCode(codigo?: number | undefined): Promise<setores[]>
    bulkUpInsertEnviados(data: { mobileCode: number; erpCode: number; }[]): Promise<void | mysql.ResultSetHeader[]>

    /**Consulta atravez de um array com os codigo dos setores */
    findSectorIn(codigos: number[]): Promise<setores[]>

}


export class SectorRepository implements ISectorRepository {
    private connection: mysql.Pool
    private databaseMobile: string
    private databaseStock: string

    constructor(connection: mysql.Pool, databaseMobile: string, databaseStock: string) {
        this.connection = connection;
        this.databaseMobile = databaseMobile;
        this.databaseStock = databaseStock;
    }

    async bulkUpInsertEnviados(data: { mobileCode: number, erpCode: number }[]): Promise<ResultSetHeader[] | void> {
        if (data.length === 0) return;
        const params = [];
        const values = [];

        if (data.length > 0) {
            for (const i of data) {
                params.push(" ( ? , ? ) ");
                values.push(i.mobileCode, i.erpCode);
            }
        }
        const sqlInsert = `INSERT INTO ${this.databaseMobile}.setores_enviados (id_mobile, codigo_sistema) VALUES
               ${params.join(', ')}
                ON DUPLICATE KEY UPDATE     
                    id_mobile = VALUES(id_mobile),
                    codigo_sistema= VALUES (codigo_sistema)
               `;

        const [result] = await this.connection.query(sqlInsert, values);
        return result as ResultSetHeader[]
    }

    async insertEnviados(data: { mobileCode: number, erpCode: number }) {
        const sqlInsert = `INSERT INTO ${this.databaseMobile}.setores_enviados (id_mobile, codigo_sistema) VALUES (?, ?)  
                                ON DUPLICATE KEY UPDATE  id_mobile = VALUES(id_mobile),  codigo_sistema =VALUES(codigo_sistema)`;
        const values = [data.mobileCode, data.erpCode];
        const [result] = await this.connection.query(sqlInsert, values) as ResultSetHeader[];
        return result;
    }

    async findSectorByCode(codigo?: number) {
        const baseSQl = `SELECT 
                                        s.*,
                                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                                        FROM ${this.databaseStock}.setores s `

        let whereClause = `;`;
        if (codigo && codigo != undefined) {

            whereClause = `WHERE s.CODIGO = ${codigo};`;
        }
        const sql = baseSQl + whereClause;

        const [arrSetor] = await this.connection.query(sql);
        return arrSetor as setores[]
    }


    async findSectorIn(codigos: number[]): Promise<setores[]> {
          const sql = `SELECT 
                                        s.*,
                                        DATE_FORMAT(s.DATA_CADASTRO, '%Y-%m-%d') AS DATA_CADASTRO
                                        FROM ${this.databaseStock}.setores s
                                        WHERE s.CODIGO IN ( ? )`

              const [arrSetor] = await this.connection.query(sql, [codigos] );
        return arrSetor as setores[]
    }
}