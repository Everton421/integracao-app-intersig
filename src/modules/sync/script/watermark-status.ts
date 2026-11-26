import dbConn from "../../../database/connection/database-connection.ts";
import { createSyncWatermarkRepository } from "../services/recovery-runner.ts";

async function main(): Promise<void> {
    const repository = createSyncWatermarkRepository();
    const watermarks = await repository.findAll();

    console.table(
        watermarks.map((watermark) => ({
            tabela: watermark.tabela_origem,
            status: watermark.status,
            ultimo_sucesso_em: watermark.ultimo_sucesso_em,
            ultima_tentativa_em: watermark.ultima_tentativa_em,
            ultima_falha_em: watermark.ultima_falha_em,
            tentativas: watermark.tentativas,
            ultimo_erro: watermark.ultimo_erro,
        }))
    );
}

main()
    .then(async () => {
        await dbConn.end();
    })
    .catch(async (error) => {
        console.error("[sync] Erro ao consultar watermark:", error);
        try {
            await dbConn.end();
        } catch {
            // ignore
        }
        process.exit(1);
    });
