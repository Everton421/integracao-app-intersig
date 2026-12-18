import { type IRepository } from "../../contracts/IRepository.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { ApiClient } from "../../services/api-client.ts";
import { type cad_clie } from "./contracts/cad_clie.ts";
import { type inputPostCustomer, type resultRequestPostCustomer } from "./contracts/cliente-mobile.ts";


export class ServiceSyncCustomers extends BaseSyncDriver<cad_clie> {

        private api: ApiClient;

        constructor(api: ApiClient, repository: IRepository<cad_clie>) {
                super(repository);
                this.api = api;
        }

        mappingToShipping(customerErp: cad_clie): inputPostCustomer {
                const { CODIGO, NOME, CELULAR, CEP, ENDERECO, RG, NUMERO, CPF, CIDADE, DATA_CADASTRO, DATA_RECAD, VENDEDOR, BAIRRO, ESTADO, ATIVO } = customerErp;
                return {
                        codigo: Number(CODIGO),
                        id: String(CODIGO),
                        celular: String(CELULAR),
                        nome: String(NOME),
                        cep: String(CEP),
                        endereco: String(ENDERECO),
                        ie: String(RG),
                        numero: String(NUMERO),
                        cnpj: String(CPF),
                        cidade: String(CIDADE),
                        data_cadastro: DATA_CADASTRO,
                        data_recadastro: DATA_RECAD,
                        vendedor: Number(VENDEDOR),
                        bairro: String(BAIRRO),
                        estado: String(ESTADO),
                        ativo: String(ATIVO) as 'S' | 'N'
                }
        }


        async deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string; }> {
                const response = await this.api.delete<{ success: boolean, message: string }>(`/clientes/${code}`);
                return response.data
        }

        async submitRequest(data: any) {
                const payload = this.mappingToShipping(data);
                const response = await this.api.post<resultRequestPostCustomer>("/clientes", payload);
                return response.data
        }

        async updateRequest(data: cad_clie) {
                const payload = this.mappingToShipping(data);
                const response = await this.api.put<resultRequestPostCustomer>("/clientes", payload);
                return response.data
        }


        async bulkSubmitRequest(data: inputPostCustomer[]): Promise<resultRequestPostCustomer[]> {
                const response = await this.api.post<resultRequestPostCustomer[]>("/bulk/clientes", data);
                return response.data
        }
        /**
         * Envia o cliente pelo codigo interno do sistema
         * @param code 
         */
        async syncCustomerByCode( code:number  ){
               await super.syncDataByEvent({
                id: 1,
                tabela_origem: 'cad_clie',
                id_registro : code,
                tipo_evento: 'INSERT',
                dados_json: null,
                status: 'PENDENTE',
                setor: 0,
                tabela: 0,
                id_message: null,
                id_evento: 1,
                criado_em: '2026-01-01',
                })
        }
}






