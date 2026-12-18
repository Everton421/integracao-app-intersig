import { ServiceSyncLoteSerieFactory } from "../modules/lotes-series/service-sync-lote-serie-factory.ts";

const loteSerieShipping = ServiceSyncLoteSerieFactory.create();

await loteSerieShipping.syncDatabulkOperation();
