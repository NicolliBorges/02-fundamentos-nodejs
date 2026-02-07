import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {

    await knex.schema.alterTable('transactions', (table) => {
        table.uuid('session_id').after('id').index // quero que essa coluna fique depois da coluna id. Index, siginifica que vou fazer muitas buscas em transações expecificas de um id de uma sessão
    })
}


export async function down(knex: Knex): Promise<void> {

    await knex.schema.alterTable('transactions', (table) => {
        table.dropColumn('session_id')
    })

}

