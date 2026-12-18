export interface cad_serv { 
CODIGO:number
APLICACAO:string
GRUPO:number
MARCA:number
MODELO:number
TIPO_SERV:number
DATA_CADASTRO:string
GARANTIA:number
VALOR:number
LBV:number
CUSTO_MEDIO:number
ULT_CUSTO:number
ATIVO:'S' | 'N'
NO_SITE:'S' | 'N'
OUTRO_COD:string
DESCRICAO:string
DESTACAR: 'S' | 'N'
updated_at?: string
}
