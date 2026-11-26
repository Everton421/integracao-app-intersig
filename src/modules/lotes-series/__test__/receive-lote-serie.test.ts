import test from "node:test";
import { ReceiveLoteSerieService } from "../service/service-receive-lote-serie.ts";

test("teste recebimento de lote serie ",  async ()=> {
    try {

   const result = await ReceiveLoteSerieService.receiveByEvent({
        codigo:768081,
        data_cadastro: '2026-11-17',
        data_recadastro:'2026-11-17 00:00:00',
        lote: null,
         produto:1,
         serie:"TESTE00001"
    })
    console.log(result);
        
    } catch (error) {
        
    console.log(error);
    }
})