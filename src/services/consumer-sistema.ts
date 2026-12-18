import amqplib, { type Channel, type Message } from 'amqplib';
import { type event } from "../contracts/event.ts";
import { ServiceSyncCategoryFactory } from "../modules/category/service-sync-categories-factory.ts";
import { ServiceSyncServiceFactory } from "../modules/service/service-sync-service-factory.ts";
import { ServiceSyncSectorFactory } from "../modules/sector/service-sync-sector-factory.ts";
import { ServiceSyncServiceTypeFactory } from "../modules/service-type/service-sync-service-type-factory.ts";
import { ServiceSyncSupplierFactory } from '../modules/supplier/service-sync-supplier-factory.ts';
import { ServiceSendPurchaseOrder } from '../modules/purchase-order/service-send-purchase-order.ts';
import { ServiceSyncSalesOrder } from '../modules/sales-order/services/service-sync-sales-orders.ts';
import { delay } from '../utils/delay.ts';
import { retryAsync } from '../utils/retry.ts';
import { ServiceSyncRequeriment } from '../modules/requirement/service-sync-requirement.ts';
import { ProductShippingService } from '../modules/products/services/product-shipping-service.ts';
import { ProdSectorShippingService } from '../modules/product-sector/prod-sector-shipping-service.ts';
import { LoteSerieSectorFactory } from '../modules/lote-serie-setor/services/lote-serie-sector-factory.ts';
 
import { ReconciliationErpService } from './reconciliation-erp-service.ts';
import { ServiceSyncBrandFactory } from '../modules/brands/service-sync-brands-factory.ts';
import { ServiceSyncCustomerFactory } from '../modules/customer/service-sync-customers-factory.ts';
import { ServiceSyncLoteSerieFactory } from '../modules/lotes-series/service-sync-lote-serie-factory.ts';
import { VehicleShippingFactory } from '../modules/vehicles/vehicle-shipping-factory.ts';
import { ApiClient } from './api-client.ts';
import { SyncTimestampsRepository } from '../modules/sync-timestamps/sync-timestamps-repository.ts';
import dbConn, { MOBILE } from '../database/connection/database-connection.ts';

const RECONNECT_DELAY = 5000;

const syncBrandService  = ServiceSyncBrandFactory.create();
const syncCategoryService = ServiceSyncCategoryFactory.create();
const serviceSyncCustomers = ServiceSyncCustomerFactory.create();
const syncSectorService = ServiceSyncSectorFactory.create();
const syncServiceService = ServiceSyncServiceFactory.create();
const syncServiceTypeService = ServiceSyncServiceTypeFactory.create();
const syncSupplierService = ServiceSyncSupplierFactory.create();
const syncVehicleService = VehicleShippingFactory.create();
const api = new ApiClient();

const syncTimestampsRepository = new SyncTimestampsRepository(dbConn,MOBILE);


function isNetworkOrServiceUnavailable(error: any): boolean {
  const code = error?.code || error?.cause?.code;
  const status = error?.response?.status || error?.status;

  const connectionErrors = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET'];
  if (connectionErrors.includes(code)) return true;

  if ([500, 502, 503, 504].includes(status)) return true;

  return false;
}


// Bloqueio global único (evita múltiplas chamadas simultâneas)
let isRecovering = false;

async function handleApiOutage(msg: Message, channel: Channel) {
  if (isRecovering) return;
  isRecovering = true;

  console.error(`[ALERTA] API Mobile fora do ar! Interrompendo consumo e aguardando restabelecimento...`);

  // Loop de verificação (Health Check)
  let recovered = false;
  while (!recovered) {
    await delay(10000, "[...] Aguardando 10 segundos antes de tentar novamente...");
    try {
      await api.get('/health');
      console.log("[V] Conexão com API Mobile restabelecida!");
      recovered = true;
    } catch {
      console.log("[x] API Mobile continua indisponível.");
    }
  }

  // Com a API de volta, executa a busca por data no ERP
  try {
     const [ { ultimo_envio }] = await syncTimestampsRepository.getLastSync();

      await ReconciliationErpService.sendDataAfter( new Date(ultimo_envio) );
       await syncTimestampsRepository.upInsert();
     

  } catch (err) {
    console.error("[!] Erro durante reconciliação pós-queda:", err);
  }

  // Devolve a mensagem que falhou de volta para a fila original AGORA que a API voltou
  channel.nack(msg, false, true);

  isRecovering = false;
  console.log("[✓] Fila liberada para continuar o processamento normal.");
}

export async function consumer_sistema(
  productShippingService: ProductShippingService, 
  prodSectorShippingService: ProdSectorShippingService
): Promise<void> {

  const loteSerieSectorShipping = LoteSerieSectorFactory.createLoteSerieShopping();
  const loteSerieShipping =await ServiceSyncLoteSerieFactory.create();

  const URL = process.env.BROKER_URL_SISTEMA;
  const EXCHANGE = process.env.EXCHANGE_NAME_SISTEMA!;
  const QUEUE_NAME = process.env.QUEUE_NAME_SISTEMA!;

  if (!QUEUE_NAME || !EXCHANGE) {
    throw new Error("Verificar variáveis de ambiente do broker do sistema.");
  }

  async function startConsumer() {
    // 1. Tenta reconciliar ao iniciar a aplicação
    try {
     const [ { ultimo_envio }] = await syncTimestampsRepository.getLastSync();
      await ReconciliationErpService.sendDataAfter(new Date(ultimo_envio));
    } catch (error) {
      console.error("[!] Falha na sincronização inicial por data. O worker continuará para conectar no broker.", error);
    }

    const conn = await amqplib.connect(URL!);
    const channel = await conn.createChannel();

    const DL_EXCHANGE = 'dlx.sistema';
    const DL_QUEUE = 'dlq.sistema';

    await channel.assertExchange(EXCHANGE, 'fanout', { durable: true });
    await channel.assertExchange(DL_EXCHANGE, 'fanout', { durable: true });
    const dlq = await channel.assertQueue(DL_QUEUE, { durable: true });
    await channel.bindQueue(dlq.queue, DL_EXCHANGE, '');

    const q = await channel.assertQueue(QUEUE_NAME, {
      durable: true,
      arguments: { 'x-dead-letter-exchange': DL_EXCHANGE }
    });

    await channel.bindQueue(q.queue, EXCHANGE, '');

    console.log(`[*] Worker (ERP) iniciado na fila [${QUEUE_NAME}] `);
    channel.prefetch(1);

    const delaySyncData = 500;

    await channel.consume(q.queue, async (msg) => {
      if (!msg) return;

      try {
        const conteudo = JSON.parse(msg.content.toString());
        if (!conteudo) {
          channel.ack(msg);
          return;
        }

        const data = conteudo as event;
        console.log(`[ERP] Mensagem recebida: ${data.tipo_evento} - Tabela: ${data.tabela_origem} ID: ${data.id_registro}`);

         
        switch (data.tabela_origem) {
          case 'lotes_series':
            await loteSerieShipping.syncDataByEvent(data);
            break;
          case 'requerimentos': 
            await delay(delaySyncData);
            await ServiceSyncRequeriment.syncDataByEvent(data);
            break;
          case 'lote_serie_setor':
            await loteSerieSectorShipping.SendLoteSerieSectorByEvent(data);
            break;
          case 'cad_prod':
            await delay(delaySyncData);
            await productShippingService.syncDataByEvent(data);
            break;
          case 'cad_serv':
            await syncServiceService.syncDataByEvent(data);
            break;
          case 'tipos_os':
            await syncServiceTypeService.syncDataByEvent(data);
            break;
          case 'setores':
            await syncSectorService.syncDataByEvent(data);
            break;
          case 'prod_setor':
            await retryAsync(() => prodSectorShippingService.shippingProdSector(data.id_registro, data.setor));
            break;
          case 'cad_clie':
            await delay(delaySyncData);
            await serviceSyncCustomers.syncDataByEvent(data);
            break;
          case 'cad_pgru':
            await syncCategoryService.syncDataByEvent(data);
            break;
          case 'cad_pmar':
            await syncBrandService.syncDataByEvent(data);
            break;
          case 'cad_forn': 
            await delay(delaySyncData);
            await syncSupplierService.syncDataByEvent(data);
            break;
          case 'cad_veic':
            await syncVehicleService.syncDataByEvent(data);
            break;
          case 'cad_orca':
            await delay(delaySyncData);
            await retryAsync(() => ServiceSyncSalesOrder.syncData(data));
            break;
          case 'cad_comp':
            await delay(delaySyncData);
            await retryAsync(() => ServiceSendPurchaseOrder.send(data));
            break;
          default:
            console.log("[ERP] Evento sem ação necessária.");
        } 

        // Se chegou até aqui com sucesso, dá ACK na mensagem e atualiza o checkpoint
        channel.ack(msg);
 
          // atualiza data de ultimo envio
       const resultUpinsert = await syncTimestampsRepository.upInsert();

      } catch (e: any) {
        console.error("[ERP] Falha ao processar mensagem:", e?.message || e);

        // Se o erro foi de conexão/API fora do ar
        if (isNetworkOrServiceUnavailable(e)) {
          // Segura a execução AQUI dentro até a API voltar e roda o delay corretamente
          await handleApiOutage(msg, channel);
        } else {
          // Erro de regra de negócio/dados inválidos -> Vai para a DLQ
          console.log("[DLQ] Enviando mensagem com erro permanente para a DLQ.");
          channel.nack(msg, false, false);
        }
      }
    }, { noAck: false });

    conn.on('error', (err) => console.error(`[!] Erro na conexão RabbitMQ do ERP: ${err.message}`));
    conn.on('close', () => {
      console.warn(`[!] Conexão com o RabbitMQ do ERP perdida. Reconectando em ${RECONNECT_DELAY / 1000}s...`);
      setTimeout(startConsumer, RECONNECT_DELAY);
    });
    channel.on('error', (err) => console.error(`[!] Erro no canal RabbitMQ do ERP: ${err.message}`));
  }

  await startConsumer();
}