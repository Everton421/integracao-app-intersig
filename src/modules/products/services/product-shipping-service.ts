import { BaseSyncDriver } from "../../../drivers/base-sync-driver.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { delay } from "../../../utils/delay.ts";
import { ProductDataAcess } from "../data-acess/product-data-acess.ts";
import { type dataProductCreated } from "../interfaces/data-product-created.ts";
import { type dataProductErpForShipping } from "../interfaces/data-product-erp-for-shipping.ts";
import { type dataTableMappProduct } from "../interfaces/data-table-mapp-product.ts";
import { MappingProductShipping } from "../mapping/mapping-product-shipping.ts";


export class ProductShippingService extends BaseSyncDriver<dataProductErpForShipping> {
    private api: ApiClient;
    private mappingProductShipping: MappingProductShipping;
    private productDataAcess: ProductDataAcess;
    private mappProduct?: dataTableMappProduct;

    constructor(
        mappingProductShipping: MappingProductShipping,
        productDataAcess: ProductDataAcess,
        PUBLICO: string,
        MOBILE: string,
        api: ApiClient
    ) {
        super(productDataAcess as any);
        this.mappingProductShipping = mappingProductShipping;
        this.productDataAcess = productDataAcess;
        this.api = api;
        // compat: mantem assinaturas antigas sem quebrar call sites existentes
        void PUBLICO;
        void MOBILE;
    }

    private async loadMappProduct(): Promise<dataTableMappProduct> {
        if (!this.mappProduct) {
            const [mapp] = await this.productDataAcess.searchMappProducts();
            if (!mapp) {
                throw new Error("Mapeamento de produto (mapeamento_produtos) n�o encontrado.");
            }
            this.mappProduct = mapp;
        }
        return this.mappProduct;
    }

    mappingToShipping(data: dataProductErpForShipping) {
        if (!this.mappProduct) {
            throw new Error("Mapeamento de produto não carregado.");
        }
        return this.mappingProductShipping.mappingToShipping(data, this.mappProduct);
    }

    async deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string; }> {
        const response = await this.api.delete<{ success: boolean, message: string }>(`/produtos/${code}`);
        return response.data
    }

    async submitRequest(data: dataProductErpForShipping) {
        await this.loadMappProduct();
        const payload = this.mappingToShipping(data);
        const response = await this.api.post<dataProductCreated>("/produtos", payload);
        return response.data
    }

    async updateRequest(data: dataProductErpForShipping) {
        await this.loadMappProduct();
        const payload = this.mappingToShipping(data);
        const response = await this.api.put<dataProductCreated>("/produtos", payload);
        return response.data
    }

    async bulkSubmitRequest(data: any[]): Promise<any[]> {
        await this.loadMappProduct();
        const payload = data.map((i) => this.mappingToShipping(i as dataProductErpForShipping));
        const response = await this.api.post<any[]>("/bulk/produtos", payload);
        return response.data
    }

    override async syncDatabulkOperation(): Promise<void> {
        const dataToShipping = await this.repository.findAll();
        const CHUNK_SIZE = 1000;
        let acumulator = 0;

        console.log(`[!] Encontrado ${dataToShipping.length} de registros no para envio.`);
        const dataShippedToInsert: { mobileCode: number, erpCode: number }[] = [];

        for (let i = 0; i < dataToShipping.length; i += CHUNK_SIZE) {
            const chunk = dataToShipping.slice(i, i + CHUNK_SIZE);
            acumulator += chunk.length;
            await delay(1000, `[V] Enviando ${acumulator} de ${dataToShipping.length}...`)

            const response = await this.bulkSubmitRequest(chunk);

            for (const data of response ?? []) {
                dataShippedToInsert.push({ erpCode: Number(data.id), mobileCode: Number(data.codigo) })
            }
        }

        if (dataShippedToInsert.length) {
            const CHUNK_SIZE_LOCAL_INSERT = 5000;
            for (let i = 0; i < dataShippedToInsert.length; i += CHUNK_SIZE_LOCAL_INSERT) {
                const chunk = dataShippedToInsert.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                await this.repository.bulkUpInsertSynced(chunk)
            }
        } else {
            // fallback: garante registro local quando a API n�o retorna os ids
            const fallback = dataToShipping.map((item) => ({ mobileCode: Number((item as any).codigo), erpCode: Number((item as any).codigo) }));
            const CHUNK_SIZE_LOCAL_INSERT = 5000;
            for (let i = 0; i < fallback.length; i += CHUNK_SIZE_LOCAL_INSERT) {
                const chunk = fallback.slice(i, i + CHUNK_SIZE_LOCAL_INSERT);
                await this.repository.bulkUpInsertSynced(chunk)
            }
        }
    }

    /**
     * Compat: envio unit�rio por c�digo ERP (usado por prod-sector e fluxos legados).
     */
    async shippingProduct(erpCodeProduct: number) {
        try {
            const [dataProductErp] = await this.productDataAcess.findErpByCode(erpCodeProduct);
            if (!dataProductErp) {
                return { success: false, message: `Produto ${erpCodeProduct} n�o encontrado no ERP.` }
            }

            const response = await this.submitRequest(dataProductErp);
            const mobileCode = Number(response?.codigo ?? response?.id ?? erpCodeProduct);
            await this.productDataAcess.upInsertSynced(mobileCode, erpCodeProduct);

            return { success: true, message: '' }
        } catch (error) {
            throw error
        }
    }

    /**
     * Compat: usado pela reconcilia��o/sync-modules para enviar um chunk j� carregado.
     */
    async shippingProductChunk(rows: dataProductErpForShipping[]): Promise<void> {
        if (!rows.length) return;

        await this.loadMappProduct();
        const payload = rows.map((row) => this.mappingToShipping(row));
        await this.api.post("/bulk/produtos", payload);

        await this.productDataAcess.bulkUpInsertSynced(
            rows.map((row) => ({ mobileCode: Number(row.codigo), erpCode: Number(row.codigo) }))
        );
    }

    /**Envia produtos em lote */
    async bulkShippingProduct() {
        await this.syncDatabulkOperation();
    }

    async bulkShippingProductUpdatedAt(updatedAt: string) {
        const dataProductErp = await this.productDataAcess.findErpUpdatedAt(updatedAt);
        const CHUNK_SIZE = 1000;
        let acumulator = 0;

        console.log(`[!] Encontrado ${dataProductErp.length} de registros de produtos.`)

        for (let i = 0; i < dataProductErp.length; i += CHUNK_SIZE) {
            const chunk = dataProductErp.slice(i, i + CHUNK_SIZE);
            await this.shippingProductChunk(chunk);

            acumulator += chunk.length;
            await delay(1000, `[V] Enviando ${acumulator} de ${dataProductErp.length}...`)
        }
    }

}