import { LoteSerieShoppingFactory } from "../modules/lotes-series/service/lote-serie-shipping-factory.ts";

 const loteSerieShipping = LoteSerieShoppingFactory.createShipping();

 await loteSerieShipping.bulkShippingLoteSerie()