export interface IInputCreateMobileCategory {
   codigo: number;
   id: string;
   descricao: string;
   ativo: "S" | "N";
}

export interface IResponseCreateMobileCategory {
    codigo: number;
    id: string;
    descricao: string;
    ativo: "S" | "N";
    data_cadastro: string
    data_recadastro: string
}
