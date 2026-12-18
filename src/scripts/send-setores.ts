import dbConn, { ESTOQUE, MOBILE } from "../database/connection/database-connection.ts";
import { SectorRepository } from "../modules/sector/repository-setor.ts";
import { ServiceSyncSectorFactory } from "../modules/sector/service-sync-sector-factory.ts";

const service = ServiceSyncSectorFactory.create();
const repository = new SectorRepository(dbConn, MOBILE, ESTOQUE!);
const sectors = await repository.findAll();

for (const sector of sectors) {
  const result = await service.syncDataByEvent({
    criado_em: sector.DATA_CADASTRO,
    dados_json: JSON.stringify(sector),
    id: 0,
    id_evento: sector.CODIGO,
    id_message: '0',
    id_registro: sector.CODIGO,
    setor: 1,
    status: 'PROCESSADO',
    tabela: 0,
    tabela_origem: 'setores',
    tipo_evento: 'INSERT',
  });
  console.log(result);
}
