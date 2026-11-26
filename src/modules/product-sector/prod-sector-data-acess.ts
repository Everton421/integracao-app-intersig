import { type Pool, type ResultSetHeader } from "mysql2/promise";
import { type dataProdSectorErp } from "./interfaces/data-prod-sector-erp.ts";
import { type dataProdSectorReceived } from "./interfaces/data-prod-sector-received.ts";

export class ProdSectorDataAcess { 

       private connection :Pool
        private databaseStock: string;

        constructor(connection: Pool, databaseStock: string ){
            this.connection = connection; 
            this.databaseStock = databaseStock;
        }

   async findAll( ) :Promise< dataProdSectorErp[]> {
      const sql =  `SELECT  
                                 ps.PRODUTO,
                                 ps.SETOR,
                                 ps.ESTOQUE,
                                 COALESCE( ps.LOCAL_PRODUTO, '') AS LOCAL_PRODUTO, 
                                 COALESCE( ps.LOCAL1_PRODUTO, '') AS LOCAL1_PRODUTO, 
                                 COALESCE( ps.LOCAL2_PRODUTO, '') AS LOCAL2_PRODUTO, 
                                 COALESCE( ps.LOCAL3_PRODUTO, '') AS LOCAL3_PRODUTO, 
                                 COALESCE( ps.LOCAL4_PRODUTO, '') as LOCAL4_PRODUTO,
                                 DATE_FORMAT(ps.DATA_RECAD, '%Y-%m-%d %H:%i:%s') AS DATA_RECAD

                     FROM  ${this.databaseStock}.prod_setor ps  `;
                      const [arrProdSector] = await this.connection.query(sql );
                  return arrProdSector as dataProdSectorErp[]
   }


    async fincUpdatedAt( updatedAt:string ): Promise<dataProdSectorErp[]>{
                const sql = `SELECT
                                 ps.PRODUTO,
                                 ps.SETOR,
                                 ps.ESTOQUE,
                                 COALESCE( ps.LOCAL_PRODUTO, '') AS LOCAL_PRODUTO, 
                                 COALESCE( ps.LOCAL1_PRODUTO, '') AS LOCAL1_PRODUTO, 
                                 COALESCE( ps.LOCAL2_PRODUTO, '') AS LOCAL2_PRODUTO, 
                                 COALESCE( ps.LOCAL3_PRODUTO, '') AS LOCAL3_PRODUTO, 
                                 COALESCE( ps.LOCAL4_PRODUTO, '') as LOCAL4_PRODUTO,
                                 DATE_FORMAT(ps.DATA_RECAD, '%Y-%m-%d %H:%i:%s.%f') AS DATA_RECAD
                     FROM  ${this.databaseStock}.prod_setor ps
                     WHERE ps.DATA_RECAD IS NOT NULL
                       AND ps.DATA_RECAD >= ?
                     ORDER BY
                      ps.DATA_RECAD ASC 
                    ;`; 
        const [result] = await this.connection.query(sql,  updatedAt  );
            return result as dataProdSectorErp[];
    }


    async updateProdSector( dataProdSector: dataProdSectorReceived   ){
         const sqlProd_setor = ` INSERT INTO ${this.databaseStock}.prod_setor  
                             SET
                            ESTOQUE = ${dataProdSector.estoque},
                            LOCAL1_PRODUTO = '${dataProdSector.local1_produto}',
                            LOCAL2_PRODUTO = '${dataProdSector.local2_produto}',
                            LOCAL3_PRODUTO = '${dataProdSector.local3_produto}',
                            DATA_RECAD = NOW(),
                            LOCAL4_PRODUTO = '${dataProdSector.local4_produto}',
                            PRODUTO =  ${dataProdSector.produto} ,
                            SETOR =  ${dataProdSector.setor} 
                            ON DUPLICATE KEY UPDATE
                            ESTOQUE = ${dataProdSector.estoque},
                             SETOR=VALUES(SETOR),
                            PRODUTO=VALUES(PRODUTO),
                            LOCAL1_PRODUTO = '${dataProdSector.local1_produto}',
                            LOCAL2_PRODUTO = '${dataProdSector.local2_produto}',
                            LOCAL3_PRODUTO = '${dataProdSector.local3_produto}',
                            DATA_RECAD = NOW(),
                            LOCAL4_PRODUTO = '${dataProdSector.local4_produto}' 
                         `;
                            const [ result ]   = await this.connection.query(sqlProd_setor)  
                            return result as ResultSetHeader;
    }

    async updateStockByProductAndSector(  product:number, sector:number, quantity:number ){
         let sqlProd_setor = ` INSERT INTO ${this.databaseStock}.prod_setor  
                             set
                            ESTOQUE = ? ,
                            DATA_RECAD = NOW(),
                            PRODUTO = ?,
                            SETOR = ? 
                            ON DUPLICATE KEY UPDATE
                           ESTOQUE= ? 

                         `;

                     
                  const [ result ]   = await this.connection.query(sqlProd_setor, [ quantity, product, sector ,quantity ])  
                            return result as ResultSetHeader;
    }

     async findStockByProductAndSector ( produto:number, setor:number){
            const sqlStock = `SELECT  
                                 ps.PRODUTO,
                                 ps.SETOR,
                                 ps.ESTOQUE,
                                 COALESCE( ps.LOCAL_PRODUTO, '') AS LOCAL_PRODUTO, 
                                 COALESCE( ps.LOCAL1_PRODUTO, '') AS LOCAL1_PRODUTO, 
                                 COALESCE( ps.LOCAL2_PRODUTO, '') AS LOCAL2_PRODUTO, 
                                 COALESCE( ps.LOCAL3_PRODUTO, '') AS LOCAL3_PRODUTO, 
                                 COALESCE( ps.LOCAL4_PRODUTO, '') as LOCAL4_PRODUTO
                     FROM  ${this.databaseStock}.prod_setor ps WHERE ps.PRODUTO = ? AND ps.SETOR = ? `;
                  const [arrCurrentStockAtDestinationSector] = await this.connection.query(sqlStock, [ produto,  setor]);
                  return arrCurrentStockAtDestinationSector as dataProdSectorErp[]
    }
 
     async findTotalStockProductAndSector(  produto:number, setor?:number){
         let sqlStock = `SELECT ESTOQUE FROM  ${this.databaseStock}.prod_setor WHERE PRODUTO = ? `;
         const valuesSearch = [produto];
            if(setor){
               sqlStock += ` AND SETOR = ?  `
               valuesSearch.push(setor);
            }

           const [arrCurrentStockAtDestinationSector] = await this.connection.query(sqlStock, valuesSearch);
           return arrCurrentStockAtDestinationSector as {ESTOQUE: number}[]
     }

}