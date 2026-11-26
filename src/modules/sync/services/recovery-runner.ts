import dbConn from "../../../database/connection/database-connection.ts";
import { CommunicationMonitor } from "../../../services/communication-monitor.ts";
import { SyncWatermarkRepository } from "../repository/sync-watermark-repository.ts";
import { loadSyncRecoveryConfig } from "../sync-config.ts";
import { buildReconciliationModules } from "../sync-modules.ts";
import { ReconciliationService } from "./reconciliation-service.ts";

export function createSyncWatermarkRepository(): SyncWatermarkRepository {
    return new SyncWatermarkRepository(dbConn);
}

export function createReconciliationService(): ReconciliationService {
    const config = loadSyncRecoveryConfig();
    const watermarkRepository = createSyncWatermarkRepository();
    const monitor = new CommunicationMonitor(watermarkRepository);

    return new ReconciliationService(
        watermarkRepository,
        buildReconciliationModules(),
        monitor,
        {
            overlapMs: config.overlapMs,
            maxPagesPerRun: config.maxPagesPerRun,
            pageSize: config.pageSize,
            initialFrom: config.initialFrom,
        }
    );
}
