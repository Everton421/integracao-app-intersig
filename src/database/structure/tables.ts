 
 


        const database_mobile = `\`${process.env.MOBILE}\``;

    export const sqlTables   = [
          `
          CREATE DATABASE IF NOT EXISTS${database_mobile}; 
          `,
          `CREATE TABLE  IF NOT EXISTS ${database_mobile}.sync_timestamps  (
              id int(11) NOT NULL AUTO_INCREMENT,
              ultimo_envio datetime NOT NULL DEFAULT '2000-01-01 00:00:00',
              PRIMARY KEY ( id )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
          `,
             `CREATE TABLE  IF NOT EXISTS ${database_mobile}.setores_enviados (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
             UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
           ) ENGINE=InnoDB AUTO_INCREMENT=0 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,

            `CREATE TABLE IF NOT EXISTS ${database_mobile}.tokens (
                   id int(11) NOT NULL AUTO_INCREMENT,
                   token text DEFAULT NULL,
                   token_type varchar(20) DEFAULT 'Bearer',
                   expires_in int(10) NOT NULL DEFAULT 0,
                   expires_at datetime NOT NULL DEFAULT '0000-00-00 00:00:00',
                   updated_at timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                  PRIMARY KEY ( id )
                  ) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4; `,

             `CREATE TABLE  IF NOT EXISTS ${database_mobile}.fotos_enviadas (
              id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
               KEY  codigo_sistema  ( codigo_sistema , id_mobile )
           ) ENGINE=InnoDB AUTO_INCREMENT=0 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci; ;
               `
          ,
             `CREATE TABLE  IF NOT EXISTS ${database_mobile}.produtos_enviados (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               PRIMARY KEY ( id ),
             UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
          ) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
             `,
             `CREATE TABLE IF NOT EXISTS ${database_mobile}.mapeamento_produtos  (
                   id  int(11) NOT NULL AUTO_INCREMENT,
                   num_fabricante varchar(255) DEFAULT NULL,
                   num_original varchar(255) DEFAULT NULL,
                   sku varchar(255) DEFAULT NULL,
                   updated_at timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                  PRIMARY KEY ( id )
                  ) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
             `,
             `
             CREATE TABLE IF NOT EXISTS ${database_mobile}.logs (
                id  int(11) NOT NULL AUTO_INCREMENT,
                status  varchar(255) DEFAULT NULL,
                id_message  varchar(255) DEFAULT NULL,
                id_registro  int(11) DEFAULT NULL,
                dados_sql  blob DEFAULT NULL,
                json_payload  blob DEFAULT NULL,
                detalhes_erro  blob DEFAULT NULL,
                detalhes  varchar(255) DEFAULT '0',
                tabela_origem  varchar(50) DEFAULT NULL,
                tipo_evento  varchar(50) DEFAULT NULL,
                criado_em  timestamp NULL DEFAULT current_timestamp(),
               PRIMARY KEY ( id )
               ) ENGINE=InnoDB DEFAULT CHARSET=latin1;
             `,
            `CREATE TABLE  IF NOT EXISTS ${database_mobile}.clientes_enviados  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
               UNIQUE KEY  codigo_sistema  ( codigo_sistema , id_mobile )

             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
            `CREATE TABLE  IF NOT EXISTS ${database_mobile}.fornecedores_enviados  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,

              `CREATE TABLE  IF NOT EXISTS ${database_mobile}.marcas_enviadas  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )

             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
              `CREATE TABLE  IF NOT EXISTS ${database_mobile}.categorias_enviadas  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
              `CREATE TABLE  IF NOT EXISTS ${database_mobile}.servicos_enviados  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
               UNIQUE KEY  codigo_sistema  ( codigo_sistema , id_mobile )
               ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
              `CREATE TABLE  IF NOT EXISTS ${database_mobile}.tiposos_enviadas  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
            `CREATE TABLE  IF NOT EXISTS ${database_mobile}.veiculos_enviados  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
               UNIQUE KEY  codigo_sistema  ( codigo_sistema , id_mobile )
             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
             `CREATE TABLE  IF NOT EXISTS ${database_mobile}.formaspagamento_enviados  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
                createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
             ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,

            ` CREATE TABLE IF NOT EXISTS  ${database_mobile}.movimentos_produtos  (
             id  int(11) NOT NULL AUTO_INCREMENT,
             id_mobile  varchar(255) NOT NULL DEFAULT '0',
             codigo_sistema  varchar(255) DEFAULT '0',
              createdAt timestamp NULL DEFAULT current_timestamp(),
               updatedAt timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY ( Id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
            ) ENGINE=InnoDB AUTO_INCREMENT=0 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;
            `,
           ` CREATE TABLE IF NOT EXISTS  ${database_mobile}.pedidos  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               createdAt  timestamp NULL DEFAULT current_timestamp(),
               updatedAt  timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
                 UNIQUE KEY  codigo_sistema  ( codigo_sistema , id_mobile )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,
          
            ` CREATE TABLE IF NOT EXISTS  ${database_mobile}.pedidos_compra  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               createdAt  timestamp NULL DEFAULT current_timestamp(),
               updatedAt  timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
              PRIMARY KEY ( id ),
               UNIQUE KEY  codigo_sistema  ( codigo_sistema , id_mobile )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,

             ` CREATE TABLE IF NOT EXISTS  ${database_mobile}.requerimentos  (
               id  int(11) NOT NULL AUTO_INCREMENT,
               id_mobile  varchar(255) NOT NULL DEFAULT '0',
               codigo_sistema  varchar(255) DEFAULT '0',
               createdAt  timestamp NULL DEFAULT current_timestamp(),
               updatedAt  timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
              PRIMARY KEY ( id ),
              UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,
             
` CREATE TABLE IF NOT EXISTS  ${database_mobile}.lotes_series_enviadas  (
                id  int(11) NOT NULL AUTO_INCREMENT,
                id_mobile  varchar(255) NOT NULL DEFAULT '0',
                codigo_sistema  varchar(255) DEFAULT '0',
                createdAt  timestamp NULL DEFAULT current_timestamp(),
                updatedAt  timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
               PRIMARY KEY ( id ),
               UNIQUE  KEY  codigo_sistema  ( codigo_sistema , id_mobile )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,
            
             ` CREATE TABLE IF NOT EXISTS  ${database_mobile}.product_mapping  (
                id  int(11) NOT NULL AUTO_INCREMENT,
                tenant_id  varchar(20) NOT NULL,
                target_field  varchar(50) NOT NULL,
                source_field  varchar(50) NOT NULL,
                default_value  varchar(100) DEFAULT NULL,
                is_active  tinyint(1) NOT NULL DEFAULT 1,
                createdAt  timestamp NULL DEFAULT current_timestamp(),
                updatedAt  timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY ( id ),
                UNIQUE KEY  uq_tenant_target  ( tenant_id , target_field )
            ) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;`,

               
        ]



 