

  type TypeProductOrder = {
  codigo: number;
  preco: number;
  quantidade: number;
  desconto: number;
  total: number;
  frete: number;
  sequencia: number;
  descricao: string;
  id: string;
  controle_lote_serie: "S" | ""; // Poderia ser 'S' | 'N' se preferir ser mais restrito
  quantidade_separada: number;
  quantidade_faturada: number;
  lote_serie: number;
  sku: string;
  num_original: string;
  num_fabricante: string;
  fotos: string[];
  series: {
    lote_serie: number;
    quantidade: number;
    serie: string;
    lote: null | string;
  }[];
  dados_setor: {
    setor: string;
    local_produto: null | string;
    local1_produto: null | string;
    local2_produto: null | string;
    local3_produto: null | string;
    local4_produto: null | string;
    estoque: number;
  }[];
};

  export type TypeServiceOrder = {
  codigo: number;
  quantidade: number;
  desconto: number;
  total: number;
  valor: number;
  aplicacao: string;
  id: number;
};

  type TypeInstallmentOrder = {
  parcela: number;
  valor: number;
  vencimento: string;
};

  type TypeCustomerOrder = {
  codigo: number;
  nome: string;
  id: string;
  cep: string;
  bairro: string;
  celular: string;
  cidade: string;
  estado: string;
  numero: string;
  endereco: string;
  cnpj:string;
  ie:string
};

  type TypeSupplierOrder = {
  codigo: number;
  nome: string;
  id: number;
  cep: string;
  bairro: string;
  celular: string;
  cidade: string;
  estado: string;
  numero: string;
  endereco: string;
  cnpj:string;
};

    type typeBranchCompanyOrder = {
       codigo: number,
       nome_fantasia: string,
       razao_social: string,
       cnpj: string,
       ativo: "S" | "N"
  }
     type statusOrderSeparation =  'NAO INICIADA' | 'EM ANDAMENTO' | 'PAUSADA' | 'CONCLUIDA' | 'RECUSADA'  

     type statusExecution = 'NAO INICIADA' | 'EM ANDAMENTO' | 'PAUSADA' | 'CONCLUIDA' | 'RECUSADA'  ;
     /**Tipo de ordem de servico */
     type typeOrderServiceType = {
      codigo:number; id:string, descricao:string
  }


export type ResponseOrderRequest = {
    codigo: number;
  id: string;
  id_externo: null | string;
  id_interno: null | string;
  vendedor: number;
  situacao: "EA" | "FI" | "RE" | "AI" | "FP" | "BM"; // Ex: "EA"
  situacao_separacao: 'N' | 'P' | 'I';  
   status_separacao: statusOrderSeparation,
   status_execucao:statusExecution,
    inicio_execucao:string
    fim_execucao:string
   usuario_execucao: number
   observacoes_execucao: string | null
   operacao:  'COMPRA'  | 'VENDA' | 'ORDEM_SERVICO',
   origem:  'INTERNO' | 'EXTERNO'
  contato: null | string;
  descontos: number;
  frete: number;
  forma_pagamento: number;
  quantidade_parcelas: number;
  total_geral: number;
  total_produtos: number;
  total_servicos: number;
  veiculo: number;
  data_cadastro: string;
  data_recadastro: string;
  tipo_os: typeOrderServiceType | null;
  enviado: "S" | "N"; // Ex: "S"
  tipo:   number;
  nome: string;
  observacoes: null | string;
  observacoes2: null | string;
  marketplace: null | string;
  produtos: TypeProductOrder[];
  servicos: TypeServiceOrder[];
  parcelas: TypeInstallmentOrder[];
  cliente: TypeCustomerOrder;
  setor: number;
  fornecedor: TypeSupplierOrder;
  filial:  typeBranchCompanyOrder | null ;
  usuario: number;
  usuario_separacao: number;
  inicio_separacao: string;
  fim_separacao: string;
}
