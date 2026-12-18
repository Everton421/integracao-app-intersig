import dbConn, { MOBILE, PUBLICO } from "../database/connection/database-connection.ts";
import { BrandRepository } from "../modules/brands/repository-brand.ts";
import { ServiceSyncBrandFactory } from "../modules/brands/service-sync-brands-factory.ts";

const service = ServiceSyncBrandFactory.create();
const repository = new BrandRepository(dbConn, MOBILE, PUBLICO!);
const brands = await repository.findErpBrandByCode();

for (const brand of brands) {
  const result = await service.syncDataByEvent({
    criado_em: brand.DATA_CADASTRO,
    dados_json: JSON.stringify(brand),
    id: 0,
    id_evento: brand.CODIGO,
    id_message: '0',
    id_registro: brand.CODIGO,
    setor: 1,
    status: 'PROCESSADO',
    tabela: 0,
    tabela_origem: 'cad_pmar',
    tipo_evento: 'INSERT',
  });
  console.log(result);
}
