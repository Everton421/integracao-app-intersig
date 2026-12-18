export interface IInputCreateMobileServiceType {
  codigo: number;
  id: string;
  descricao: string;
  data_cadastro: string;
  data_recadastro: string;
}

export interface IResponseCreateMobileServiceType {
  codigo: number;
  id: number | string;
  descricao: string;
  data_cadastro: string;
  data_recadastro: string;
}
