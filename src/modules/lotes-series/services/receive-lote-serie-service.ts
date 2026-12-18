import { BaseReceiveDriver } from "../../../drivers/base-receive-driver.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { type EventLoteSerie } from "../contracts/event-lote-serie.ts";
import { LoteSerieRepository } from "../lote-serie-repository.ts";

export class ReceiveLoteSerieService extends BaseReceiveDriver<EventLoteSerie, void> {
    private repository: LoteSerieRepository;
    private api: ApiClient;

    constructor(repository: LoteSerieRepository, api: ApiClient) {
        super();
        this.repository = repository;
        this.api = api;
    }

    protected validate(payload: EventLoteSerie): void {
        if (!payload?.codigo || !payload?.produto) {
            throw new Error('Payload de lote/serie invalido: codigo e produto sao obrigatorios.');
        }
    }

    protected async applyToErp(payload: EventLoteSerie): Promise<void> {
        const existing = await this.repository.findSyncedByMobileCode(Number(payload.codigo));
        if (existing.length > 0) {
            const erpCode = Number(existing[0].codigo_sistema);
            await this.repository.updateErpByCode(erpCode, payload);
            return;
        }

        const erpCode = await this.repository.upsertFromMobile(payload);
        await this.repository.upInsertSynced(Number(payload.codigo), erpCode);
    }

    async resolveErpCodeByMobileId(mobileCode: number): Promise<number> {
        return this.ensureSyncedByMobileCode(mobileCode);
    }

    async ensureSyncedByMobileCode(mobileCode: number): Promise<number> {
        const existing = await this.repository.findSyncedByMobileCode(Number(mobileCode));
        if (existing.length > 0) {
            return Number(existing[0].codigo_sistema);
        }

        const response = await this.api.get<EventLoteSerie[]>('/lotes-series/search', {
            params: { codigo: mobileCode },
        });
        const payload = response.data?.[0];
        if (!payload?.codigo) {
            throw new Error(`Lote/serie ${mobileCode} nao encontrado na API mobile.`);
        }

        const existingAfterFetch = await this.repository.findSyncedByMobileCode(Number(payload.codigo));
        if (existingAfterFetch.length > 0) {
            return Number(existingAfterFetch[0].codigo_sistema);
        }

        const erpCode = await this.repository.upsertFromMobile(payload);
        await this.repository.upInsertSynced(Number(payload.codigo), erpCode);
        return erpCode;
    }

    protected buildSuccessMessage(payload: EventLoteSerie): string {
        return `Lote/serie ${payload.codigo} recebido com sucesso.`;
    }
}
