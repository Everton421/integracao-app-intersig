import { type ResultSetHeader } from "mysql2";
import dbConn, { MOBILE } from "../connection/database-connection.ts";
import { sqlTables } from "../structure/tables.ts";
import mysql from 'mysql2/promise'
import { type IRepositoryTimesTamps } from "../../contracts/IRepositoryTimestamps.ts";


export class SeedStructureTables { 
    private connection: mysql.Pool
    private MOBILE:string
    private repositoryTimesTamps: IRepositoryTimesTamps
    
    constructor(connection: mysql.Pool, MOBILE:string, repositoryTimesTamps: IRepositoryTimesTamps){
        this.connection = connection;
        this.MOBILE = MOBILE;
        this.repositoryTimesTamps=repositoryTimesTamps;
    }

    private async verifyConfigMappingProduct(){
            const [dataConfigMappingProduct] = await dbConn.query(`SELECT * FROM ${MOBILE}.mapeamento_produtos where id = 1;`)
            const configMappingProduct =  dataConfigMappingProduct as any[];
            if(!configMappingProduct.length ){
            await this.connection.query( `INSERT INTO  ${this.MOBILE}.mapeamento_produtos ( id , num_fabricante , num_original , sku ) VALUES (1,'num_fabricante','num_original','sku' );`);
            }
        }  

      async  create() {
            for( const i of sqlTables){

                try{
                const [rows ] = await this.connection.query(i as string) ;
                const result = rows as ResultSetHeader;
                if( result.affectedRows > 0 ) console.log(result);
                }catch(e){
                    console.log(e)
                    continue;
                }
            }
             await this.verifyConfigMappingProduct()
             await this.repositoryTimesTamps.insertIfNotExistsDefaultTimesTamps()
        }
}

 

