import { type ResultSetHeader, type  Pool } from "mysql2/promise";
import { type table_enviados } from "../../../contracts/table-enviados.ts";
import { type IRepository } from "../../../contracts/IRepository.ts";
import { type ChangedQuery, type ChangePage } from "../../sync/contracts/changed-page.ts";
import { type dataProductErpForShipping } from "../interfaces/data-product-erp-for-shipping.ts";
import { type dataTableMappProduct } from "../interfaces/data-table-mapp-product.ts";


export class ProductDataAcess implements IRepository<dataProductErpForShipping> {
    private connection: Pool
    private publicDatabase: string
    private mobileDatabase: string

    constructor(connection: Pool, publicDatabase = '', mobileDatabase = '') {
        this.connection = connection;
        this.publicDatabase = publicDatabase;
        this.mobileDatabase = mobileDatabase;
    }

    private buildProductSelect(publicDatabase: string): string {
        return ` SELECT  
                               p.CODIGO codigo,  
                               0 as estoque, 
                               COALESCE(   ROUND(pp.preco,2 ),  0.00 ) as preco,
                               COALESCE( p.GRUPO, 0) as grupo, 
                               p.CONTR_LOTE_SERIE as controle_lote_serie,
                               COALESCE(und.SIGLA,'UND') as unidade_medida,
                               p.DESCRICAO descricao, 
                               COALESCE(p.NUM_FABRICANTE, '') num_fabricante,
                               COALESCE(p.NUM_ORIGINAL ,'') num_original,
                               COALESCE(p.OUTRO_COD, '') sku,
                               COALESCE( p.MARCA, 0) as marca,
                               p.ATIVO  ativo,
                               p.TIPO tipo,
                               COALESCE(cf.NCM , '0000.00.00') as class_fiscal,
                               p.ORIGEM origem,
                               p.CST cst,
                               p.outro_cod2 ,
                               DATE_FORMAT(p.DATA_RECAD, '%Y-%m-%d %H:%i:%s.%f') AS DATA_RECAD,
                               coalesce(DATE_FORMAT(p.DATA_CADASTRO, '%Y-%m-%d'),'0000-00-00 00:00:00') AS data_cadastro,
                               COALESCE( CONVERT( p.OBSERVACOES1 USING utf8), '')  as observacoes1,
                               COALESCE( CONVERT(p.OBSERVACOES2 USING utf8),'' ) as observacoes2,
                               COALESCE( CONVERT(p.OBSERVACOES3 USING utf8), '') as observacoes3
                          FROM   ${publicDatabase}.cad_prod p 
                                  left join  ${publicDatabase}.prod_tabprecos pp on pp.produto = p.codigo
                                  left join  ${publicDatabase}.tab_precos tp on tp.codigo = pp.tabela
                                  left join  ${publicDatabase}.class_fiscal cf on cf.codigo = p.class_fiscal
                                  left join  ${publicDatabase}.unid_prod und on und.produto = p.CODIGO and und.PADR_SAI = 'S' AND und.PADR_SEP= 'S'`;
    }

    /**
     * 
     * @param publicDatabase banco de dados PUBLICO.
     * @param code Parametro opcional, caso preenchido a fun��o ira buscar os dados do produto.
     * @returns 
     */
    async  searchProductErp(publicDatabase:string, code?:number ){
                          const baseSql = this.buildProductSelect(publicDatabase);

                          let param = ` WHERE tp.padrao = 'S'
                              group by  p.CODIGO
                              order by p.CODIGO;`;
                          if(code && code != undefined){
                              param = `
                             WHERE  p.CODIGO = '${code}' AND tp.padrao = 'S'
                              group by  p.CODIGO
                              order by p.CODIGO;
                              `
                          } 
                          const sql = baseSql + param;
                              const [ rows ] = await this.connection.query(sql);
                          return rows as dataProductErpForShipping[];
        }
         
        async  searchProductErpUpdatedAt(publicDatabase:string, updatedAt: string ){
                          const baseSql = this.buildProductSelect(publicDatabase);

                          let param = ` WHERE tp.padrao = 'S'
                            AND (p.DATA_RECAD > ? OR pp.DATA_RECAD > ?) 
                              group by  p.CODIGO
                              order by p.CODIGO;`;
                    
                          const sql = baseSql + param;
                              const [ rows ] = await this.connection.query(sql, [updatedAt,updatedAt] );
                          return rows as dataProductErpForShipping[];
        }

    /**
     * Busca produtos alterados em uma janela de tempo usando pagina��o keyset.
     * Ordena por DATA_RECAD + CODIGO para manter o cursor consistente.
     */
    async findChangedSince(publicDatabase: string, query: ChangedQuery): Promise<ChangePage<dataProductErpForShipping>> {
        const values: (string | number)[] = [query.since, query.until];

        let cursorClause = '';
        if (query.after) {
            cursorClause = `
                AND (
                    p.DATA_RECAD > ?
                    OR (p.DATA_RECAD = ? AND p.CODIGO > ?)
                )`;
            values.push(query.after.timestamp, query.after.timestamp, query.after.key);
        }

        values.push(query.limit);

        const sql = `${this.buildProductSelect(publicDatabase)}
                     WHERE tp.padrao = 'S'
                       AND p.DATA_RECAD >= ?
                       AND p.DATA_RECAD <= ?
                       ${cursorClause}
                     group by p.CODIGO
                     order by p.DATA_RECAD ASC, p.CODIGO ASC
                     LIMIT ?;`;

        const [result] = await this.connection.query(sql, values);
        const rows = result as dataProductErpForShipping[];
        const last = rows.length > 0 ? rows[rows.length - 1] : null;
        const lastTimestamp = last?.DATA_RECAD ?? null;

        const nextCursor = rows.length === query.limit && last && lastTimestamp
            ? { timestamp: lastTimestamp, key: String(last.codigo) }
            : null;

        return { rows, lastTimestamp, nextCursor };
    }

              
    async searchShippedProducts(mobileDatabase: string , search: Partial<table_enviados>){
            const {codigo_sistema, createdAt, id, id_mobile, updatedAt  } = search;

        const baseSql=`SELECT * FROM ${mobileDatabase}.produtos_enviados `;

        const searchParams=[]
        const valuesSearch=[]

              if(codigo_sistema) { 
                searchParams.push(' codigo_sistema = ? ');
                valuesSearch.push(codigo_sistema);
              }
              if(createdAt) { 
                searchParams.push(' createdAt = ? ');
                valuesSearch.push(createdAt);
              }
              if(id) { 
                searchParams.push(' id = ? ');
                valuesSearch.push(id);
              }
              if(id_mobile) { 
                searchParams.push(' id_mobile = ? ');
                valuesSearch.push(id_mobile);
              }
              if(updatedAt) { 
                searchParams.push(' updatedAt = ? ');
                valuesSearch.push(updatedAt);
              }
               const whereClause = ` WHERE `;
                
              const finalSql = baseSql + whereClause + searchParams.join(' AND ');
         
                 const [resultVerifyProduct] = await this.connection.query(finalSql, valuesSearch);
              return resultVerifyProduct as table_enviados[];
    }

    async InsertShippedProducts(mobileDatabase:string,  erpCodeProduct:number, mobileCode:number){
            const sql = `INSERT INTO ${mobileDatabase}.produtos_enviados set codigo_sistema = ? , id_mobile = ?`; 
            const values =[ erpCodeProduct , mobileCode]
                   const [resulInsert] = await this.connection.query(sql, values) ;
            return resulInsert as ResultSetHeader  
    }


    /**
     * 
     * @param mobileDatabase 
     * @param erpCodeProduct 
     * @returns 
     */
async bulkInsertShippedProducts(mobileDatabase:string,  erpCodeProducts:number[]  ){
            const placeholders = [];
            const values =[];
            
            for(const code of erpCodeProducts){
                placeholders.push("( ? , ? )")
                values.push( code, code);
            }

            const sql = `INSERT INTO ${mobileDatabase}.produtos_enviados  (  codigo_sistema, id_mobile ) VALUES
                ${placeholders.join(', ')}
                ON DUPLICATE KEY UPDATE codigo_sistema = VALUES( codigo_sistema )
            `; 

                   const [resulInsert] = await this.connection.query(sql, values) ;
            return resulInsert as ResultSetHeader  
    }

    

async searchMappProducts(mobileDatabase: string = this.mobileDatabase  ){

        const sql=`SELECT * FROM ${mobileDatabase}.mapeamento_produtos  WHERE ID = 1;`;
                 const [resultVerifyProduct] = await this.connection.query(sql);
              return resultVerifyProduct as dataTableMappProduct[]; 
    }

    async findSyncedByErpCode(idRegistro: number): Promise<table_enviados[]> {
        const [result] = await this.connection.query(
            `SELECT * FROM ${this.mobileDatabase}.produtos_enviados WHERE codigo_sistema = ?;`,
            [idRegistro]
        );
        return result as table_enviados[];
    }

    async findErpByCode(idRegistro: number): Promise<dataProductErpForShipping[]> {
        return this.searchProductErp(this.publicDatabase, idRegistro);
    }

    async findAll(): Promise<dataProductErpForShipping[]> {
        return this.searchProductErp(this.publicDatabase);
    }

    async deleteSyncedByErpCode(idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `DELETE FROM ${this.mobileDatabase}.produtos_enviados WHERE codigo_sistema = ?;`,
            [idRegistro]
        );
        return result as ResultSetHeader;
    }

    async upInsertSynced(responseCode: any, idRegistro: number): Promise<ResultSetHeader> {
        const [result] = await this.connection.query(
            `INSERT INTO ${this.mobileDatabase}.produtos_enviados SET id_mobile = ?, codigo_sistema = ? ON DUPLICATE KEY UPDATE codigo_sistema = ?;`,
            [responseCode, idRegistro, idRegistro]
        );
        return result as ResultSetHeader;
    }

    async findErpUpdatedAt(updatedAt: string): Promise<dataProductErpForShipping[]> {
        return this.searchProductErpUpdatedAt(this.publicDatabase, updatedAt);
    }
 
    async bulkUpInsertSynced(data: { mobileCode: number; erpCode: number }[]): Promise<ResultSetHeader | void> {
        if (!data.length) return;

        const placeholders: string[] = [];
        const values: number[] = [];

        for (const item of data) {
            placeholders.push("( ? , ? )");
            values.push(item.mobileCode, item.erpCode);
        }

        const sql = `INSERT INTO ${this.mobileDatabase}.produtos_enviados (id_mobile, codigo_sistema) VALUES
            ${placeholders.join(', ')}
            ON DUPLICATE KEY UPDATE
                id_mobile = VALUES(id_mobile),
                codigo_sistema = VALUES(codigo_sistema)`;

        const [result] = await this.connection.query(sql, values);
        return result as ResultSetHeader;
    }
}