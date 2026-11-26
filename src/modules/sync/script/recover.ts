import dbConn from "../../../database/connection/database-connection.ts";
import { createReconciliationService, createSyncWatermarkRepository } from "../services/recovery-runner.ts";

async function main(): Promise<void> {
    const args = process.argv.slice(2);
    const tabelaOrigem = args.find((arg) => !arg.startsWith('--'));
    const dryRun = args.includes('--dry-run');
    const untilArg = args.find((arg) => arg.startsWith('--until='));
    const until = untilArg ? untilArg.split('=')[1] : undefined;

    const watermarkRepository = createSyncWatermarkRepository();
    const released = await watermarkRepository.releaseStaleInProgress();
    if (released > 0) {
        console.log(`[sync] ${released} watermark(s) em EM_ANDAMENTO liberados.`);
    }

    const reconciliationService = createReconciliationService();
    const result = await reconciliationService.recoverAll({ tabelaOrigem, until, dryRun });

    console.log(JSON.stringify(result, null, 2));
}

main()
    .then(async () => {
        await dbConn.end();
    })
    .catch(async (error) => {
        console.error("[sync] Erro na recuperação:", error);
        try {
            await dbConn.end();
        } catch {
            // ignore
        }
        process.exit(1);
    });
