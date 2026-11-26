import { type ChangedQuery, type ChangePage } from "./changed-page.ts";

export interface ReconciliationModule<T = unknown> {
    readonly tabelaOrigem: string;
    readonly pageSize: number;
    findChangedSince(query: ChangedQuery): Promise<ChangePage<T>>;
    sendChunk(rows: T[]): Promise<void>;
}
