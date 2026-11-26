import { ApiClient } from "../../services/api-client.ts";
import { delay } from "../../utils/delay.ts";
import { ProductDataAcess } from "../products/data-acess/product-data-acess.ts";
import { ProductShippingService } from "../products/services/product-shipping-service.ts";
import { ProdSectorDataAcess } from "./prod-sector-data-acess.ts";
import { type dataProdSectorErp } from "./interfaces/data-prod-sector-erp.ts";
import { MappingProdSectorShipping } from "./mapping-prod-sector-shipping.ts";

type responseBulUpdateProdSector = {
    success: boolean,
    message: string,
    lote_id: string
}

export class ProdSectorShippingService {

    private prodSectorDataAcess: ProdSectorDataAcess;
    private productShippingService: ProductShippingService
    private productDataAcess: ProductDataAcess;
    private ESTOQUE: string;
    private MOBILE: string;
    private mappingProdSectorShipping: MappingProdSectorShipping;
    private api: ApiClient;


    constructor(prodSectorDataAcess: ProdSectorDataAcess, productShippingService: ProductShippingService, productDataAcess: ProductDataAcess, ESTOQUE: string, MOBILE: string, mappingProdSectorShipping: MappingProdSectorShipping, 
        api: ApiClient  ) {
        this.prodSectorDataAcess = prodSectorDataAcess;
        this.productShippingService = productShippingService;
        this.productDataAcess = productDataAcess;
        this.ESTOQUE = ESTOQUE;
        this.MOBILE = MOBILE;
        this.mappingProdSectorShipping = mappingProdSectorShipping;
        this.api = api;
    }


      /**
     * Envia um chunk já obtido do ERP (usado pela recuperação).
     * Não atualiza watermark: o ReconciliationService controla a janela.
     */
    async shippingProdSectorChunk(rows: dataProdSectorErp[]): Promise<void> {
        if (!rows.length) return;

        const payload = rows.map((row) => this.mappingProdSectorShipping.mappingToShipping(row));

        const response = await this.api.post<responseBulUpdateProdSector>("/bulk/produtos-setor", payload );

        if (response.data && response.data.success === false) {
            throw new Error(response.data.message || 'Falha no envio em lote do prod_setor.');
        }
    }


    async shippingProdSector(product: number, sector: number) {
        const origin = process.env.API_ORIGIN_NAME || 'erp_integration';

        const context = { tabelaOrigem: 'prod_setor', operacao: 'event' };
        let resultFunction = { success: true, message: '', data: null } as { success: boolean, message: string, data: any };

        const dataProdSectorErp = await this.prodSectorDataAcess.findStockByProductAndSector( product, sector);

        if (dataProdSectorErp.length > 0) {
            let isProductShipped = false;

            // verifica se o produto já foi enviado anteriormente.
            let resultverfyProductIsShipped = await this.productDataAcess.searchShippedProducts(this.MOBILE, { codigo_sistema: product });

            isProductShipped = resultverfyProductIsShipped.length > 0;

            // tenta enviar caso o produto nao fora enviado.
            if (!isProductShipped) {
                console.log(`[V] Produto ${product} ainda nao doi enviado, efetuando envio...`)
                let resultPostProduct = await this.productShippingService.shippingProduct(product);
                if (resultPostProduct.success) {
                    isProductShipped = true;
                    console.log(`[V] Produto ${product} enviado com sucesso.`)
                }
            }

            if (isProductShipped) {
                // dados do produto no setor.
                const dataProdSector = dataProdSectorErp[0];

                // dados do produto no setor para enviar para api.
                const payloadToShippingProdSector = this.mappingProdSectorShipping.mappingToShipping(dataProdSector);

                try {
                    const resultRequestProdSector = await this.api.put("/produtos-setor", payloadToShippingProdSector ,{
                            headers: {
                                source: origin
                            }
                        }
                    );

                    if (resultRequestProdSector && (resultRequestProdSector.status == 200 || resultRequestProdSector.status == 201)) {
                        resultFunction.success = true
                        resultFunction.message = `[V] produto ${product} atualizado no setor ${sector}.`
                        // Não avança o watermark: um evento isolado não garante que todos os
                        // registros anteriores foram enviados. O avanço é feito pela recuperação.
                    }

                } catch (error) {
                    
                    throw error;
                }

            } else {
                resultFunction.success = false
                resultFunction.message = `[X] não foi possivel fazer o envio do produto ${product}.`
            }

        } else {
            resultFunction.success = false
            resultFunction.message = `[X] não foi encontrado produto ${product} no setor ${sector}.`
        }
        return resultFunction
    }

  
    /**Envia todos os registros da tabela prod_setor */
    async bulkShippingProdSector() {
        try {
            const arrProdSectorToshipping = await this.prodSectorDataAcess.findAll();

            console.log(`[!] Encontrado ${arrProdSectorToshipping.length} de registros no prod_setor.`)

            const CHUNK_SIZE = 1000;

            let acumulator = 0;
            for (let i = 0; i < arrProdSectorToshipping.length; i += CHUNK_SIZE) {
                const chunk = arrProdSectorToshipping.slice(i, i + CHUNK_SIZE);
              
                acumulator += chunk.length;

                    await delay(1000, `[V] Enviando ${acumulator} de ${arrProdSectorToshipping.length}...`);

                    await this.shippingProdSectorChunk(chunk);
            
            }

            return { success: true, message: "ok", data: null };

        } catch (error) {
         
            throw error;
        }
    }

 async bulkShippingProdSectorUpdatedAt(updatedAt:string) {
        try {
            const arrProdSectorToshipping = await this.prodSectorDataAcess.fincUpdatedAt(updatedAt);

            console.log(`[!] Encontrado ${arrProdSectorToshipping.length} de registros no prod_setor.`)

            const CHUNK_SIZE = 1000;

            let acumulator = 0;
            for (let i = 0; i < arrProdSectorToshipping.length; i += CHUNK_SIZE) {
                const chunk = arrProdSectorToshipping.slice(i, i + CHUNK_SIZE);
              
                acumulator += chunk.length;

                    await delay(1000, `[V] Enviando ${acumulator} de ${arrProdSectorToshipping.length}...`);

                    await this.shippingProdSectorChunk(chunk);
            
            }

            return { success: true, message: "ok", data: null };

        } catch (error) {
         
            throw error;
        }
    }

}
