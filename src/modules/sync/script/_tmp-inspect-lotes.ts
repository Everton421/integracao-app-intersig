import dbConn, { ESTOQUE, PUBLICO } from "../../../database/connection/database-connection.ts";

async function main(): Promise<void> {
    const tables = [
        { label: "PUBLICO.lotes_series", name: `${PUBLICO}.lotes_series` },
        { label: "ESTOQUE.lote_serie_setor", name: `${ESTOQUE}.lote_serie_setor` },
    ];

    for (const table of tables) {
        console.log(`\n### ${table.label}`);

        const [columns] = await dbConn.query(`SHOW COLUMNS FROM ${table.name};`);
        console.table(columns);

        const [indexes] = await dbConn.query(`SHOW INDEX FROM ${table.name};`);
        console.table(indexes);

        const [triggers] = await dbConn.query(
            `SELECT TRIGGER_NAME, EVENT_MANIPULATION, ACTION_TIMING, ACTION_STATEMENT
               FROM information_schema.TRIGGERS
              WHERE EVENT_OBJECT_SCHEMA = ? AND EVENT_OBJECT_TABLE = ?;`,
            table.name.replace(/`/g, "").split(".")
        );
        console.table(triggers);

        const [count] = await dbConn.query(`SELECT COUNT(*) AS total FROM ${table.name};`);
        console.log(count);
    }

    await dbConn.end();
}

main().catch(async (error) => {
    console.error(error);
    try {
        await dbConn.end();
    } catch {
        // ignore
    }
    process.exit(1);
});
