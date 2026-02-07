import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> { // up o que essa migração vai fazer
    await knex.schema.createTable('transactions', (table) => {
        table.uuid('id').primary()

        table.text('title').notNullable()

        table.decimal('amount', 10, 2).notNullable()

        table.timestamp('created_at').defaultTo(knex.fn.now()).notNullable()


        //universal unic id 

        // recomendado que não se use chaves primarias por inteiro no banco de dados

    })

}


export async function down(knex: Knex): Promise<void> { // down o que essa migração vai desfazer
    await knex.schema.dropTable('transactions') // deletar a tabela
}

// a partir que uma migration foi enviada, não posso mais editar ela.


// migrate:rollback - volta antes da migração