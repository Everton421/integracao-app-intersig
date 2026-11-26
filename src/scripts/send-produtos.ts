import { ProductShippingFactory } from "../modules/products/services/product-shipping-factory.ts";

 const productShippingService =   ProductShippingFactory.createProductShipping();

 await productShippingService.bulkShippingProduct();

