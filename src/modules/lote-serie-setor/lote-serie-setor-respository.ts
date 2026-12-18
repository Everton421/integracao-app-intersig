import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { type lote_serie_setor } from './contracts/lote-serie-setor.ts';

 export type typeResultSynced = {
   SETOR:number
     PRODUTO:number
     LOTE_SERIE:number
     ESTOQUE:number
     id_mobile:number
     /** id unico da tabela ( AUTO INCREMENT ) */
     id:number 
 }

 


export class LoteSerieSectorRepository {
    private connection: mysql.Pool
    private databaseStock:string 
    private databaseMobile
    constructor(connection: mysql.Pool, databaseStock:string, databaseMobile:string  ) {
        this.connection = connection;
        this.databaseStock=databaseStock;
        this.databaseMobile=databaseMobile;
    }   

    async findAll() {
        const sql = ` SELECT 
                        lts.*,
                        lse.id_mobile
             FROM ${this.databaseStock}.lote_serie_setor lts 
             JOIN ${this.databaseMobile}.lotes_series_enviadas lse on lse.codigo_sistema = lts.LOTE_SERIE
             group by lts.id
         ;`;
        const [resultQueryLotesSeriesSetor] = await this.connection.query(sql);
        return resultQueryLotesSeriesSetor as typeResultSynced[];
    }

    async findErpUpdatedAt(updatedAt: string) {
        const sql = `SELECT * FROM ${this.databaseStock}.lote_serie_setor WHERE DATA_RECAD > ?  ;`;
        const [resultQueryLotesSeriesSetor] = await this.connection.query(sql, updatedAt);
        return resultQueryLotesSeriesSetor as lote_serie_setor[];
    }

 

        /**
         * 
         * @param updatedAt 
         * @returns 
         */
        async findSyncedUpdatedAt(updatedAt: string) {
        const sql = `SELECT 
                        lts.*,
                        lse.id_mobile
             FROM ${this.databaseStock}.lote_serie_setor lts 
            JOIN ${this.databaseMobile}.lotes_series_enviadas lse on lse.codigo_sistema = lts.LOTE_SERIE
             WHERE lts.DATA_RECAD > ?  
             group by lts.id
             ;`;
        const [resultQueryLotesSeriesSetor] = await this.connection.query(sql, updatedAt);
        return resultQueryLotesSeriesSetor as typeResultSynced[];
    }



    async findById(  id: number) {
        const sql = `   SELECT 
                            lts.*,
                            lse.id_mobile
                 FROM ${this.databaseStock}.lote_serie_setor lts 
                JOIN ${this.databaseMobile}.lotes_series_enviadas lse on lse.codigo_sistema = lts.LOTE_SERIE
                  WHERE lts.id > ?  
                group by lts.id
            `;
        const [resultQueryLotesSeriesSetor] = await this.connection.query(sql, id);
        return resultQueryLotesSeriesSetor as typeResultSynced[];
    }

    async updateLoteSerieSetor(  setor: number, produto: number, lote_serie: number, estoque: number) {
        const sqlUpdateLoteSerieSetor = ` INSERT INTO ${this.databaseStock}.lote_serie_setor SET 
                                                      SETOR = ?,
                                                      PRODUTO =?,
                                                      LOTE_SERIE =?,
                                                      ESTOQUE = ?
                                                          ON DUPLICATE KEY UPDATE 
                                                      ESTOQUE = ? `

        const dataStockSeries = [setor, produto, lote_serie, estoque, estoque];
        const [resultStockSeries] = await this.connection.query(sqlUpdateLoteSerieSetor, dataStockSeries)
        return resultStockSeries as ResultSetHeader
    }


    async findStockSeriesByProductAndSector( product: number, loteSerie: number, sector: number) {
        const sqlStockSeries = `SELECT * FROM  ${this.databaseStock}.lote_serie_setor WHERE PRODUTO = ? AND LOTE_SERIE = ? AND SETOR = ? `;

        const [arrCurrentStockSeriesAtSourceSector] = await this.connection.query(sqlStockSeries, [product, loteSerie, sector]);
        return arrCurrentStockSeriesAtSourceSector as lote_serie_setor[];

    }
}
