
export type inputPostCustomer = {
    codigo: number,
    id: string
    celular: string
    nome: string
    cep: string
    endereco: string
    ie: string
    numero: string
    cnpj: string
    cidade: string
    data_cadastro: string
    data_recadastro: string
    vendedor: number
    bairro: string
    estado: string
   ativo:  'S' | 'N' 

}

   export type resultRequestPostCustomer = 
    {
   codigo: number,
   id:  string ,
   celular: string,
   nome:  string ,
   cep:  string ,
   endereco: string,
   ie: string,
   numero:  string ,
   cnpj:  string ,
   cidade: string,
   data_cadastro:  string ,
   data_recadastro: string,
   vendedor: number,
   estado: string,
   bairro: string,
   ativo:  'S' | 'N' 
}