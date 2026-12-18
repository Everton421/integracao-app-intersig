import amqplib from 'amqplib';

const [codigoArg, produtoArg, loteArg, serieArg] = process.argv.slice(2);
const codigo = Number(codigoArg);
const produto = Number(produtoArg);

if (!Number.isFinite(codigo) || !Number.isFinite(produto)) {
    throw new Error('Uso: npm run publish:lote-serie -- <codigo> <produto> [lote] [serie]');
}

const brokerUrl = process.env.BROKER_URL_MOBILE;
const exchange = process.env.EXCHANGE_NAME_MOBILE;
const cnpj = process.env.CNPJ;
const configuredOrigin = process.env.API_ORIGIN_NAME || 'erp_integration';
const origin = process.env.LOTE_SERIE_ORIGIN
    ?? (configuredOrigin === 'erp_integration' ? 'api_mobile' : 'erp_integration');

if (!brokerUrl || !exchange || !cnpj) {
    throw new Error('Verificar variaveis de ambiente [BROKER_URL_MOBILE, EXCHANGE_NAME_MOBILE, CNPJ]');
}

if (origin === configuredOrigin) {
    throw new Error('A origem da mensagem deve ser diferente de API_ORIGIN_NAME para ser processada.');
}

const timestamp = new Date().toISOString();
const message = {
    metadata: {
        tenant_id: cnpj,
        event: 'lotesserie.inserido',
        timestamp,
        origin,
    },
    data: {
        codigo,
        produto,
        lote: loteArg ?? null,
        serie: serieArg ?? null,
        data_cadastro: timestamp,
        data_recadastro: timestamp,
    },
};

const connection = await amqplib.connect(brokerUrl);

try {
    const channel = await connection.createChannel();
    await channel.assertExchange(exchange, 'topic', { durable: true });

    const routingKey = `tenant.${cnpj}.lotesserie.inserido`;
    channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)), {
        persistent: true,
        contentType: 'application/json',
    });

    await channel.close();
} finally {
    await connection.close();
}

console.log(`[PUBLISH] lotesserie.inserido enviado: ${JSON.stringify(message.data)}`);
