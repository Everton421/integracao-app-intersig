import { BaseReceiveDriver } from "../../../drivers/base-receive-driver.ts";
import { ApiClient } from "../../../services/api-client.ts";
import { DateService } from "../../../utils/date.ts";
import { LoteSerieRepository } from "../../lotes-series/lote-serie-repository.ts";
import { LoteSerieSectorRepository } from "../lote-serie-setor-respository.ts";
import { type ILoteSerieLinkResolver } from "../contracts/ILoteSerieLinkResolver.ts";

type responseloteSerieSetorRequest = {
    setor: number;
    produto: number;
    lote_serie: number;
    estoque: number;
    lote: null | string;
    serie: null | string;
    data_recadastro: string;
};

export type LoteSerieSetorInput = {
    setor: number;
    produto: number;
    lote_serie: number;
    estoque: number;
};

export class ReceiveLoteSerieSetor extends BaseReceiveDriver<LoteSerieSetorInput, number> {
    private api: ApiClient;
    private dateService: DateService;
    private loteSerieRepository: LoteSerieRepository;
    private loteSerieSectorRepository: LoteSerieSectorRepository;
    private loteSerieLinkResolver: ILoteSerieLinkResolver;

    constructor(
        api: ApiClient,
        dateService: DateService,
        loteSerieRepository: LoteSerieRepository,
        loteSerieSectorRepository: LoteSerieSectorRepository,
        loteSerieLinkResolver: ILoteSerieLinkResolver,
    ) {
        super();
        this.api = api;
        this.dateService = dateService;
        this.loteSerieRepository = loteSerieRepository;
        this.loteSerieSectorRepository = loteSerieSectorRepository;
        this.loteSerieLinkResolver = loteSerieLinkResolver;
    }

    protected validate(payload: LoteSerieSetorInput): void {
        if (!payload?.setor || !payload?.produto || !payload?.lote_serie || payload?.estoque === undefined) {
            throw new Error('Payload de lote/serie/setor invalido.');
        }
    }

    protected async resolveDependencies(payload: LoteSerieSetorInput): Promise<number> {
        return this.loteSerieLinkResolver.resolveErpCodeByMobileId(payload.lote_serie);
    }

    protected async applyToErp(payload: LoteSerieSetorInput, loteSerieErpCode: number): Promise<void> {
        await this.loteSerieSectorRepository.updateLoteSerieSetor(
            payload.setor,
            payload.produto,
            loteSerieErpCode,
            Number(payload.estoque),
        );
    }

    protected buildSuccessMessage(payload: LoteSerieSetorInput): string {
        return `Saldo do lote/serie ${payload.lote_serie} no setor ${payload.setor} recebido com sucesso.`;
    }

    private async processInERP(rows: responseloteSerieSetorRequest[]): Promise<void> {
        if (!rows.length) return;

        const idsLoteSeries = [...new Set(rows.map((row) => Number(row.lote_serie)))];
        let mappings = await this.loteSerieRepository.findSyncedIn(idsLoteSeries);

        const syncedIds = new Set(mappings.map((item) => Number(item.id_mobile)));
        const idsNotSynced = idsLoteSeries.filter((id) => !syncedIds.has(id));

        const CHUNK = 1000;
        for (let i = 0; i < idsNotSynced.length; i += CHUNK) {
            const chunk = idsNotSynced.slice(i, i + CHUNK);
            for (const mobileId of chunk) {
                await this.loteSerieLinkResolver.resolveErpCodeByMobileId(mobileId);
            }
        }

        if (idsNotSynced.length) {
            mappings = await this.loteSerieRepository.findSyncedIn(idsLoteSeries);
        }

        for (const row of rows) {
            const mapping = mappings.find((item) => Number(item.id_mobile) === Number(row.lote_serie));
            if (!mapping) continue;

            await this.loteSerieSectorRepository.updateLoteSerieSetor(
                row.setor,
                row.produto,
                Number(mapping.codigo_sistema),
                Number(row.estoque),
            );
        }
    }

    async getLoteSeriesSetorRequestByUpdatedAt(lastSyncDate: Date | string) {
        const updatedAt = this.dateService.formatarDataHora(lastSyncDate);
        const responseRequest = await this.api.get<responseloteSerieSetorRequest[]>(
            `/bulk/lote-serie-setor?data_recadastro=${updatedAt}`,
        );
        return responseRequest.data;
    }

    async syncByUpdatedAt(updatedAt: Date | string): Promise<void> {
        let dateSync: Date | string = updatedAt;
        let hasMorePages = false;

        do {
            const rows = await this.getLoteSeriesSetorRequestByUpdatedAt(dateSync);
            hasMorePages = rows.length >= 5000;
            if (hasMorePages) {
                dateSync = rows[rows.length - 1].data_recadastro;
            }
            await this.processInERP(rows);
        } while (hasMorePages);
    }

    async getDataAfter(lastSyncDate: Date): Promise<void> {
        await this.syncByUpdatedAt(lastSyncDate);
    }
}
