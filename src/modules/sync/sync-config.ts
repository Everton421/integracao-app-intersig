export interface SyncRecoveryConfig {
    enabled: boolean;
    runOnStartup: boolean;
    cron: string;
    overlapMs: number;
    pageSize: number;
    maxPagesPerRun: number;
    initialFrom: string | null;
}

function toBoolean(value: string | undefined, defaultValue: boolean): boolean {
    if (value === undefined || value === '') return defaultValue;
    return value === 'true' || value === '1';
}

function toNumber(value: string | undefined, defaultValue: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
}

export function loadSyncRecoveryConfig(): SyncRecoveryConfig {
    return {
        enabled: toBoolean(process.env.SYNC_RECOVERY_ENABLED, false),
        runOnStartup: toBoolean(process.env.SYNC_RECOVERY_RUN_ON_STARTUP, true),
        cron: process.env.SYNC_RECOVERY_CRON ?? '*/10 * * * *',
        overlapMs: toNumber(process.env.SYNC_RECOVERY_OVERLAP_MS, 300000),
        pageSize: toNumber(process.env.SYNC_RECOVERY_PAGE_SIZE, 5000),
        maxPagesPerRun: toNumber(process.env.SYNC_RECOVERY_MAX_PAGES, 100),
        initialFrom: process.env.SYNC_RECOVERY_INITIAL_FROM || null,
    };
}
