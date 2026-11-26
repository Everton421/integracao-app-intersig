export interface ChangeCursor {
    timestamp: string;
    key: string;
}

export interface ChangedQuery {
    since: string;
    until: string;
    limit: number;
    after?: ChangeCursor;
}

export interface ChangePage<T> {
    rows: T[];
    lastTimestamp: string | null;
    nextCursor: ChangeCursor | null;
}
