import test from "node:test";
import { ReceiveLoteSerieSetor } from "../services/service-receive-lote-serie-setor.ts";
import assert from "node:assert";
import { ReceiveLoteSerieSetorFactory } from "../services/receive-lote-serie-setor-factory.ts";
 

test(" receive-lote-serie-setor ", async ( t )=>{

    
    // await t.test("", async ()=>{
    //       const resultReceiveLoteSerieSetor = await ReceiveLoteSerieSetor.receive({ estoque: 1, lote_serie: 341824, produto: 29668, setor: 1})
    //         assert.strictEqual(resultReceiveLoteSerieSetor.success , true )
    //     })


    await t.test("", async ()=>{
        
        const resultReceiveLoteSerieSetor = ReceiveLoteSerieSetorFactory.createService();

        const result = await resultReceiveLoteSerieSetor.getDataAfter( new Date("2026-11-19") );


    })

})