import express, { type Request } from 'express';
import { type LoteSerieSetorInput } from "./modules/lote-serie-setor/services/service-receive-lote-serie-setor.ts";
import { type EventLoteSerie } from "./modules/lotes-series/contracts/event-lote-serie.ts";
import { ReceiveLoteSerieFactory } from "./modules/lotes-series/services/receive-lote-serie-factory.ts";
import { type message_movimento_produtos } from "./modules/product-movment/contracts/message-movimentos-produtos.ts";
import { insertMvto_produtos } from "./modules/product-movment/repository-movimentos.ts";
import { ReceiveRequirementSubmitted } from "./modules/requirement/use-cases/receive-requirement-submitted.ts";
import { ReceiveRequirement } from "./modules/requirement/use-cases/receive-requirement.ts";
import { type MessageSeparationOrder } from "./modules/sales-order/contracts/message-separation-order.ts";
import { UpdateSalesOrderSeparation } from "./modules/sales-order/services/service-receive-sales-order-separation.ts";
import { consumerMobile } from "./services/consumer-mobile.ts";
import { consumer_sistema } from "./services/consumer-sistema.ts";

import { type ResultSetHeader } from "mysql2";
import path from 'node:path';
import dbConn, {   MOBILE } from "./database/connection/database-connection.ts";
 
import { type message_prod_setor } from "./modules/product-sector/interfaces/message-prod-setor.ts";
import { ProdSectorFactory } from "./modules/product-sector/prod-sector-factory.ts";
import { ReceiveProdSector } from "./modules/product-sector/receive-prod-sector-service.ts";
import { ProductShippingFactory } from "./modules/products/services/product-shipping-factory.ts";
import { UpdateReceivedRequirementService } from "./modules/requirement/use-cases/update-received-requirement.ts";
import { ReceiveLoteSerieSetorFactory } from './modules/lote-serie-setor/services/receive-lote-serie-setor-factory.ts';
import { SeedStructureTables } from './database/seed/seed.ts';
import { SyncTimestampsRepository } from './modules/sync-timestamps/sync-timestamps-repository.ts';
 


type metadataRequest = {
      tenant_id: string,
      event: string,
      timestamp: string,
      origin: string
}

      const port = process.env.PORT_INTEGRATION || 5000;
 
      const productShippingService =  ProductShippingFactory.createProductShipping();

      const prodSectorShippingService = ProdSectorFactory.createProdSectorShippingService();
      
      const receiveLoteSerieSetor = ReceiveLoteSerieSetorFactory.createService();
      const receiveLoteSerieService = ReceiveLoteSerieFactory.create();



  // consumer sistema   
    await consumer_sistema( productShippingService , prodSectorShippingService);

 //consumer mobile    
 await consumerMobile('produtosetor.atualizado', ReceiveProdSector.recebiveByEvent, true)

 await consumerMobile('pedido.separado', UpdateSalesOrderSeparation.updateErpOrder, true)

 await consumerMobile('pedido.atualizado', UpdateSalesOrderSeparation.updateErpOrder, true)

 await consumerMobile('movimentosprodutos.inserido', insertMvto_produtos, true)

 await consumerMobile('lotesserie.inserido', receiveLoteSerieService.receiveByEvent.bind(receiveLoteSerieService), true);
 

 await consumerMobile('loteseriesetor.atualizado',  receiveLoteSerieSetor.receiveByEvent.bind(receiveLoteSerieSetor) , true);


 await consumerMobile('requerimento.inserido',ReceiveRequirement.receive, true);
 
 await consumerMobile('requerimento.efetuado', ReceiveRequirementSubmitted.receive , true);

 
 await consumerMobile('requerimento.atualizado', UpdateReceivedRequirementService.receive , true);


//****************************** /
//       EXPRESS
//****************************** /

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', path.join(import.meta.dirname, 'web', 'views'));


app.post("/webhook", async (req: Request, res) => {
      const origin = process.env.API_ORIGIN_NAME || 'erp_integration';

      const metadata = req.body.metadata as metadataRequest;

      console.log(`[WEBHOOK] Recebido mensagem ${metadata.event}...`)
      if (metadata.origin == origin) {
            console.log(`[WEBHOOK] Mensagem ${metadata.event} não será processada.`)
            return
      }


      if (metadata.event == 'pedido.separado') {
            const data = req.body.data as MessageSeparationOrder;
            await UpdateSalesOrderSeparation.updateErpOrderSeparation(data);
      }

      if (metadata.event == 'produtosetor.atualizado') {
            const data = req.body.data as message_prod_setor;
            await ReceiveProdSector.recebiveByEvent(data);
      }
      if (metadata.event == 'movimentosprodutos.inserido') {
            const data = req.body.data as message_movimento_produtos;
            await insertMvto_produtos(data)
      }

      if (metadata.event == 'lotesserie.inserido') {
            const data = req.body.data as EventLoteSerie;
            await receiveLoteSerieService.receiveByEvent(data);
      }
      if (metadata.event == 'loteseriesetor.atualizado') {
            const data = req.body.data as LoteSerieSetorInput;
            await receiveLoteSerieSetor.receiveByEvent(data);
      }
      return res.status(200).json({ ok: true })
})

app.get("/webhook/health", (req, res)=>{
      return res.status(200).json({ok: true })
})

app.get('/', async (req, res ) =>{
       
      type config ={
             id: number,
             num_fabricante: string
            num_original:string
            sku:string
      }
          const sql=`SELECT * FROM ${MOBILE}.mapeamento_produtos  WHERE ID = 1;`;
                       const [resultVerifyProduct] = await dbConn.query(sql) ;
                       
                       const dataConfig = resultVerifyProduct as config[];
                        const options  = [ 'num_fabricante', 'sku', 'outro_cod2', 'num_original']
                      
      res.render('index', { dataConfig:dataConfig[0], options })
});


app.post('/ajusteConfig', async ( req, res )=>{
            const num_fabricante= req.body.num_fabricante;
            const num_original= req.body.num_original;
            const sku= req.body.sku;
      const sqlUpdate = ` UPDATE ${MOBILE}.mapeamento_produtos set num_fabricante = ?, num_original = ?, sku = ? `
      const values = [ num_fabricante, num_original, sku  ];
                       const [resultVerifyProduct] = await dbConn.query(sqlUpdate,values) ;
          const dataResultVerifyProduct = resultVerifyProduct as ResultSetHeader;

          if(dataResultVerifyProduct.affectedRows > 0 ){
            res.redirect('/')
          }
        })

app.get('/produtos', (req, res ) =>{
      res.render('produtos')
})


app.listen(port, () => {
      console.log(`Server is running port: ${port}! `)
})


const seedStructureTables = new SeedStructureTables(dbConn,MOBILE, new SyncTimestampsRepository(dbConn, MOBILE));

await seedStructureTables.create();
 