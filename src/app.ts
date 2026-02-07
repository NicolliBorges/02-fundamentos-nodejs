import fastify = require('fastify')
import { knex } from './database'
import crypto from 'node:crypto'
import { env } from './env'
import { transactionRoutes } from './routes/transactions'
import cookie from '@fastify/cookie'

export const app = fastify()

// se eu quero trabalhar com cookies dentro das minhas rotas, ele precisa ser configurado antes


//testes automatizados formas da gente manter a confiança para nossa aplicação



app.register(cookie)



app.addHook('preHandler', async (req) => {
    console.log(`[${req.method}] ${req.url}`)
})

app.register(transactionRoutes, {
    prefix: 'transactions'
})

// app.get('/hello', async () => {
//   //   const transactions = await knex('transactions').insert({
//   //     id: crypto.randomUUID(), //crypo para gerar um id universal e diminuir esse numero extenso
//   //       title: 'New transaction',
//   //         amount: 1000, // valor da transação
//   //  })
//   // .returning('*')


//   //   return transactions // inserção

// //variaveis de ambiente, são informaçoes que elas podem ser diferentes em cada ambiente que nossa aplicação está executando.
// // ambientes são mommentos da nossa aplicação. Desenvolvimento, produção, testes, etc.

//   const transactions = await knex('transactions').select('*')
// .where('amount', 1000)
//   return transactions
// })

