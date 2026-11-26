import { ApiClient } from "../../../services/api-client.ts";
import { delay } from "../../../utils/delay.ts";
import { ProductDataAcess } from "../data-acess/product-data-acess.ts";
import { type dataProductCreated } from "../interfaces/data-product-created.ts";
import { MappingProductShipping } from "../mapping/mapping-product-shipping.ts";


export class ProductShippingService {
    private mappingProductShipping: MappingProductShipping;
    private productDataAcess: ProductDataAcess;
    private PUBLICO: string;
    private MOBILE: string;
    private api: ApiClient;

    constructor(mappingProductShipping: MappingProductShipping, productDataAcess: ProductDataAcess, PUBLICO: string, MOBILE: string, api: ApiClient) {
        this.mappingProductShipping = mappingProductShipping;
        this.productDataAcess = productDataAcess;
        this.PUBLICO = PUBLICO;
        this.MOBILE = MOBILE;
        this.api = api;
    }

    /**
     * 
     * @param erpCodeProduct codigo do produto no erp.
     */
    async shippingProduct(erpCodeProduct: number) {

        try {
            // dados do produto para enviar para o mobile 
            const [dataProductErp] = await this.productDataAcess.searchProductErp(this.PUBLICO, erpCodeProduct);

            // dados da configuracao do mapa para envio de produto 
            const [dataMappProduct] = await this.productDataAcess.searchMappProducts(this.MOBILE);

            // dados do produto mapeados para envio
            const payloadToSendProduct = await this.mappingProductShipping.mappingToShipping(dataProductErp, dataMappProduct)

            await this.api.post<dataProductCreated>('/produtos', payloadToSendProduct)

            await this.productDataAcess.bulkInsertShippedProducts(this.MOBILE, [payloadToSendProduct.codigo!, payloadToSendProduct.codigo!])

            return { success: true, message: '' }
        } catch (error) {
            throw error
        }

    }

    /**Envia produtos em lote */
    async bulkShippingProduct() {

        try {
            // dados dos produtos para enviar para o mobile 
            const dataProductErp = await this.productDataAcess.searchProductErp(this.PUBLICO);
            // dados da configuracao do mapa para envio de produto 
            const [dataMappProduct] = await this.productDataAcess.searchMappProducts(this.MOBILE);

            const CHUNK_SIZE = 1000;
            let acumulator = 0;

            console.log(`[!] Encontrado ${dataProductErp.length} de registros de produtos.`)

            const codigosErp = dataProductErp.map((i) => i.codigo);

            for (let i = 0; i < dataProductErp.length; i += CHUNK_SIZE) {
                const chunk = dataProductErp.slice(i, i + CHUNK_SIZE);
                const payload = chunk.map((i) => {
                    return this.mappingProductShipping.mappingToShipping(i, dataMappProduct)
                })

                acumulator += chunk.length;
                await delay(1000, `[V] Enviando ${acumulator} de ${dataProductErp.length}...`)

                await this.api.post("/bulk/produtos", payload);
            }


            for (let i = 0; i < codigosErp.length; i += CHUNK_SIZE) {
                const chunk = codigosErp.slice(i, i + CHUNK_SIZE);

                await this.productDataAcess.bulkInsertShippedProducts(this.MOBILE, chunk)
            }



        } catch (error) {
            throw error
        }

    }

    async bulkShippingProductUpdatedAt(updatedAt: string) {
        try {
            // dados dos produtos para enviar para o mobile 
            const dataProductErp = await this.productDataAcess.searchProductErpUpdatedAt(this.PUBLICO, updatedAt);
            // dados da configuracao do mapa para envio de produto 
            const [dataMappProduct] = await this.productDataAcess.searchMappProducts(this.MOBILE);

            const CHUNK_SIZE = 1000;
            let acumulator = 0;

            console.log(`[!] Encontrado ${dataProductErp.length} de registros de produtos.`)

            for (let i = 0; i < dataProductErp.length; i += CHUNK_SIZE) {
                const chunk = dataProductErp.slice(i, i + CHUNK_SIZE);
                const payload = chunk.map((i) => {
                    return this.mappingProductShipping.mappingToShipping(i, dataMappProduct)
                })

                acumulator += chunk.length;
                await delay(1000, `[V] Enviando ${acumulator} de ${dataProductErp.length}...`)

                await this.api.post("/bulk/produtos", payload);
            }

        } catch (error) {
            throw error
        }
    }


}