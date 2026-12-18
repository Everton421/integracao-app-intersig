export interface IInputCreateMobileSupplier {
  codigo: number;
  id: string;
  celular: string;
  nome: string;
  cep: string;
  endereco: string;
  ie: string;
  numero: string;
  cnpj: string;
  cidade: string;
  data_cadastro: string;
  data_recadastro: string;
  bairro: string;
  estado: string;
  ativo?: string;
}

export interface IResponseCreateMobileSupplier {
  codigo: number;
  id: string;
  celular: string;
  nome: string;
  cep: string;
  endereco: string;
  ie: string;
  numero: number | string;
  cnpj: string;
  cidade: string;
  data_cadastro: string;
  data_recadastro: string;
  bairro: string;
  estado: string;
}
