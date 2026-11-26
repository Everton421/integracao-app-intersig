import test from "node:test";
import { ReceiveLoteSerieSetorFactory } from "../services/receive-lote-serie-setor-factory.ts";
import assert from "node:assert";

test( "teste get lote-serie-setor ", async ()=>{

        const serviceReceiveLoteSerieSetor = ReceiveLoteSerieSetorFactory.createService();
        const resultRequest = await serviceReceiveLoteSerieSetor.getLoteSeriesSetorRequestByUpdatedAt( new Date("2026-11-10") );

                assert.ok( Array.isArray(resultRequest),"O retorno da api deveria ser um array" );

       assert.ok( resultRequest.length > 0, "O array com os itens veio vazio"   );

})