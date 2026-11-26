import { type CommunicationMonitor } from "../../../services/communication-monitor.ts";
import { classifyError } from "../../../services/communication-error.ts";
import { nowSqlDateTime, parseSqlDateTime, subtractMilliseconds } from "../../../utils/sql-date.ts";
import { type ChangeCursor } from "../contracts/changed-page.ts";
import { type ReconciliationModule } from "../contracts/reconciliation-module.ts";
import { type SyncWatermarkRepository } from "../repository/sync-watermark-repository.ts";

export interface RecoveryOptions {
    tabelaOrigem?: string;
    until?: string;
    overlapMs?: number;
    pageSize?: number;
    dryRun?: boolean;
}

export type RecoveryTableStatus = 'OK' | 'FALHA' | 'SEM_REGISTROS' | 'BLOQUEADO';

export interface RecoveryTableResult {
    tabelaOrigem: string;
    status: RecoveryTableStatus;
    janelaInicio: string;
    janelaFim: string;
    paginas: number;
    processados: number;
    erro?: string;
}

export interface RecoveryResult {
    iniciadoEm: string;
    finalizadoEm: string;
    tabelas: RecoveryTableResult[];
}

export interface ReconciliationServiceOptions {
    overlapMs: number;
    maxPagesPerRun: number;
    pageSize?: number;
    initialFrom?: string | null;
}

const DEFAULT_OPTIONS: ReconciliationServiceOptions = {
    overlapMs: 300000,
    maxPagesPerRun: 100,
    initialFrom: null,
};

export class ReconciliationService {

    private watermarkRepository: SyncWatermarkRepository;
    private modules: ReconciliationModule[];
    private monitor: CommunicationMonitor;
    private options: ReconciliationServiceOptions;
    private locks: Set<string> = new Set();

    constructor(
        watermarkRepository: SyncWatermarkRepository,
        modules: ReconciliationModule[],
        monitor: CommunicationMonitor,
        options?: Partial<ReconciliationServiceOptions>
    ) {
        this.watermarkRepository = watermarkRepository;
        this.modules = modules;
        this.monitor = monitor;
        this.options = { ...DEFAULT_OPTIONS, ...options };
    }

    async recoverAll(options?: RecoveryOptions): Promise<RecoveryResult> {
        const iniciadoEm = nowSqlDateTime();

        const selectedModules = options?.tabelaOrigem
            ? this.modules.filter((module) => module.tabelaOrigem === options.tabelaOrigem)
            : this.modules;

        if (selectedModules.length === 0) {
            throw new Error(`[sync] Nenhum módulo registrado para a tabela ${options?.tabelaOrigem}.`);
        }

        const tabelas: RecoveryTableResult[] = [];
        for (const module of selectedModules) {
            try {
                tabelas.push(await this.recover(module.tabelaOrigem, options));
            } catch (error) {
                tabelas.push({
                    tabelaOrigem: module.tabelaOrigem,
                    status: 'FALHA',
                    janelaInicio: '',
                    janelaFim: options?.until ?? nowSqlDateTime(),
                    paginas: 0,
                    processados: 0,
                    erro: classifyError(error).message,
                });
            }
        }

        return { iniciadoEm, finalizadoEm: nowSqlDateTime(), tabelas };
    }

    async recover(tabelaOrigem: string, options?: RecoveryOptions): Promise<RecoveryTableResult> {
        const module = this.modules.find((item) => item.tabelaOrigem === tabelaOrigem);
        if (!module) {
            throw new Error(`[sync] Módulo de recuperação não encontrado para a tabela ${tabelaOrigem}.`);
        }

        const until = options?.until ?? nowSqlDateTime();

        if (!this.acquireLock(tabelaOrigem)) {
            return {
                tabelaOrigem,
                status: 'BLOQUEADO',
                janelaInicio: '',
                janelaFim: until,
                paginas: 0,
                processados: 0,
                erro: 'Já existe uma recuperação em andamento para esta tabela.',
            };
        }

        let effectiveSince = '';
        let pages = 0;
        let processados = 0;

        try {
            const watermark = await this.watermarkRepository.findOrCreate(tabelaOrigem);
            const baseSince = watermark.ultimo_sucesso_em ?? this.options.initialFrom;

            if (!baseSince) {
                return {
                    tabelaOrigem,
                    status: 'SEM_REGISTROS',
                    janelaInicio: '',
                    janelaFim: until,
                    paginas: 0,
                    processados: 0,
                    erro: 'Watermark inicial não definido. Configure SYNC_RECOVERY_INITIAL_FROM.',
                };
            }

            const overlapMs = options?.overlapMs ?? this.options.overlapMs;
            const since = subtractMilliseconds(baseSince, overlapMs);

            const sinceTime = parseSqlDateTime(since).getTime();
            const untilTime = parseSqlDateTime(until).getTime();
            effectiveSince = sinceTime > untilTime ? until : since;

            const pageSize = options?.pageSize ?? this.options.pageSize ?? module.pageSize;
            const context = { tabelaOrigem, operacao: 'reconciliation' };
            const dryRun = options?.dryRun === true;

            let cursor: ChangeCursor | undefined;
            let lastTimestamp: string | null = null;
            let completed = false;

            while (pages < this.options.maxPagesPerRun) {
                const page = await module.findChangedSince({
                    since: effectiveSince,
                    until,
                    limit: pageSize,
                    after: cursor,
                });

                if (page.rows.length === 0) {
                    completed = true;
                    break;
                }

                if (!dryRun) {
                    await this.monitor.onAttempt(context);
                    try {
                        await module.sendChunk(page.rows);
                    } catch (error) {
                        const communicationError = classifyError(error);
                        await this.watermarkRepository.markFailure(
                            tabelaOrigem,
                            `${communicationError.kind}: ${communicationError.message}`
                        );
                        throw communicationError;
                    }
                }

                processados += page.rows.length;
                pages++;

                if (page.lastTimestamp) {
                    lastTimestamp = page.lastTimestamp;
                    if (!dryRun) {
                        await this.watermarkRepository.markSuccess(tabelaOrigem, page.lastTimestamp);
                    }
                }

                if (!page.nextCursor) {
                    completed = true;
                    break;
                }

                cursor = page.nextCursor;
            }

            if (completed && !dryRun) {
                await this.watermarkRepository.markSuccess(tabelaOrigem, lastTimestamp ?? until);
            }

            return {
                tabelaOrigem,
                status: processados > 0 ? 'OK' : 'SEM_REGISTROS',
                janelaInicio: effectiveSince,
                janelaFim: until,
                paginas: pages,
                processados,
            };
        } catch (error) {
            const communicationError = classifyError(error);
            return {
                tabelaOrigem,
                status: 'FALHA',
                janelaInicio: effectiveSince,
                janelaFim: until,
                paginas: pages,
                processados,
                erro: `${communicationError.kind}: ${communicationError.message}`,
            };
        } finally {
            this.releaseLock(tabelaOrigem);
        }
    }

    private acquireLock(tabelaOrigem: string): boolean {
        if (this.locks.has(tabelaOrigem)) return false;
        this.locks.add(tabelaOrigem);
        return true;
    }

    private releaseLock(tabelaOrigem: string): void {
        this.locks.delete(tabelaOrigem);
    }
}
