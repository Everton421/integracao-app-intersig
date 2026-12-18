export interface IInputCreateMobileBrand { 
   codigo: number;
   id: string;
   descricao: string;
   ativo: "S" | "N";
}
export interface IResponseCreateMobileBrand { 
    codigo: number;
    id: string;
    descricao: string;
    ativo: "S" | "N";
    data_cadastro: string
    data_recadastro: string
}


