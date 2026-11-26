function pad(value: number, length: number = 2): string {
    return String(value).padStart(length, '0');
}

/**
 * Formata uma data no padrão aceito pelo MySQL usando o fuso horário local:
 * YYYY-MM-DD HH:mm:ss.SSS
 */
export function formatSqlDateTime(date: Date): string {
    const ano = date.getFullYear();
    const mes = pad(date.getMonth() + 1);
    const dia = pad(date.getDate());
    const horas = pad(date.getHours());
    const minutos = pad(date.getMinutes());
    const segundos = pad(date.getSeconds());
    const milissegundos = pad(date.getMilliseconds(), 3);
    return `${ano}-${mes}-${dia} ${horas}:${minutos}:${segundos}.${milissegundos}`;
}

export function nowSqlDateTime(): string {
    return formatSqlDateTime(new Date());
}

/**
 * Converte uma data retornada pelo MySQL (DATE_FORMAT) em Date.
 * Aceita precisão de microssegundos, truncando para milissegundos.
 */
export function parseSqlDateTime(value: string): Date {
    const truncated = value.replace(/(\.\d{3})\d+$/, '$1');
    const normalized = truncated.includes('T') ? truncated : truncated.replace(' ', 'T');
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? new Date() : date;
}

export function subtractMilliseconds(value: string, milliseconds: number): string {
    return formatSqlDateTime(new Date(parseSqlDateTime(value).getTime() - milliseconds));
}
