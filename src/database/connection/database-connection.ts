import   mysql  from 'mysql2/promise';


if(!process.env.PUBLICO) throw new Error("variable process.env.PUBLICO must by configured!")
if(!process.env.VENDAS) throw new Error("variable process.env.VENDAS must by configured!")
if(!process.env.ESTOQUE) throw new Error("variable process.env.ESTOQUE must by configured!")
if(!process.env.FINANCEIRO) throw new Error("variable process.env.FINANCEIRO must by configured!")

export const PUBLICO = process.env.PUBLICO
export const VENDAS = process.env.VENDAS
export const ESTOQUE = process.env.ESTOQUE
export const FINANCEIRO = process.env.FINANCEIRO

const DB_CONFIG = { 
                      host: process.env.HOST,
                      user:  process.env.USER ,
                      password: process.env.PASSWORD,
                      connectionLimit: 10
                    };
   export  const MOBILE = `\`${process.env.MOBILE}\``;


 const dbConn = await mysql.createPool(DB_CONFIG);
     
export default dbConn;
