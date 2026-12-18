import dbConn, { MOBILE, PUBLICO } from "../database/connection/database-connection.ts";
import { CategoryRepository } from "../modules/category/repository-category.ts";
import { ServiceSyncCategoryFactory } from "../modules/category/service-sync-categories-factory.ts";

const service = ServiceSyncCategoryFactory.create();
const repository = new CategoryRepository(dbConn, MOBILE, PUBLICO!);
const categories = await repository.findErpCategoryByCode();

for (const category of categories) {
  const result = await service.syncDataByEvent({
    criado_em: category.DATA_CADASTRO,
    dados_json: JSON.stringify(category),
    id: 0,
    id_evento: category.CODIGO,
    id_message: '0',
    id_registro: category.CODIGO,
    setor: 1,
    status: 'PROCESSADO',
    tabela: 0,
    tabela_origem: 'cad_pgru',
    tipo_evento: 'INSERT',
  });
  console.log(result);
}
