export interface IInputCreateMobileSector {
  codigo: number;
  id: string;
  descricao: string;
  data_cadastro: string;
}

export interface IResponseCreateMobileSector {
  codigo: number;
  id: string;
  descricao: string;
  data_cadastro: string;
  data_recadastro: string;
  ativo: string;
}
