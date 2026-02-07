import { FastifyInstance } from "fastify"
import { knex } from "../database"
import z from "zod"
import crypto, { randomUUID } from "node:crypto"
import { checkSessionIdExists } from "../middlewares/check-session-id-exists"

// unitarios: testar exclusivamente uma unidade da sua aplicação
// integração: comunicação entre duas ou mais unidades - uma função que liga outra
// e2e - ponta a ponta: simulam um usuario interagindo com a nossa aplicação

// front-end: abre a pagina de login, digite o texto diego@rocketseat, digite a senha 123
// back-end: chamadas http, WebSockets

// Pirâmide de testes: E2E(não dependem de nenhuma tecnologia, não dependem de arquitetura)
// testes lentos === e2e
// poucos testes === e2e
// mais testes === integração
// muitos testes === unitarios

//Cookies - formas da gente manter contexto entre requisição e respostas
// você não precisa que a pessoa faça login para usar o site, podemos pegar as informações sem ela estar logada
export async function transactionRoutes(app: FastifyInstance) { // todo plugin precisa ser uma função assincrona
    // contexto de uma requisição
    // vai valer apenas para as rotas dessa pagina


    app.get('/', {
        preHandler: [checkSessionIdExists] //preHandler, vão ser executados antes das rotas
    }, async (req, res) => {

        const { sessionId } = req.cookies

        const transactions = await knex('transactions')
            .where('session_id', sessionId) // onde o id da sessão seja igual ao id da minha sessão
            .select()
        return { transactions } // retorno objeto e dentro vem transactions
    })

    // http://localhost:3333/transactions/1

    app.get('/:id',
        {
        }, async (req) => {


            const getTransactionParamsSchema = z.object({
                id: z.string().uuid(),

            })

            const { id } = getTransactionParamsSchema.parse(req.params)

            const transaction = await knex('transactions')
                .where({
                    session_id: req.cookies.sessionId,
                    id
                })
                .first()

            return { transaction }
        })

    // middleware interceptadores vão ser executados antes das rotas, vão receber os parametros, req e res

    app.get('/summary',
        {
            preHandler: [checkSessionIdExists] //preHandler, vão ser executados antes das rotas
        }, async (req) => {
            const { sessionId } = req.cookies

            const summary = await knex('transactions')
                .where('session_id', sessionId)
                .sum('amount', { as: 'amount' })
                .first() // as: nome da coluna

            return { summary }


        })
    app.post('/', async (req, reply) => {
            req.body //request body vem as informações, geralmente para criamos e atualizamos dados
            // //   const transactions = await knex('transactions').insert({
            // //     id: crypto.randomUUID(), //crypo para gerar um id universal e diminuir esse numero extenso
            // //       title: 'New transaction',
            // //         amount: 1000, // valor da transação
            // //  })
            // // .returning('*')


            // //   return transactions // inserção

            // //variaveis de ambiente, são informaçoes que elas podem ser diferentes em cada ambiente que nossa aplicação está executando.
            // // ambientes são mommentos da nossa aplicação. Desenvolvimento, produção, testes, etc.

            // const transactions = await knex('transactions').select('*')
            //     .where('amount', 1000)
            const createTransactionBodySchema = z.object({
                title: z.string(),
                amount: z.number(),
                type: z.enum(['credit', 'debit']),  // enum = uma entre algumas opções, caso não seja enviada o valor default dela production

            })

            const { title, amount, type } = createTransactionBodySchema.parse(req.body) //validando os meus dados do request body que são os dados vindo da requsição, para ver se eles bateem com o schema que eu criei

            let sessionId = req.cookies.sessionId // procurando dentro dos cookies da minha requisição se já existe uma session id
            if (!sessionId) {
                sessionId = randomUUID()
                reply.cookie('sessionId', sessionId, {
                    path: '/', // qual endereço que ele vai aceitar, se eu coloco / ele aceita todas as rotas
                    // expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 dias
                    maxAge: 60 * 60 * 24 * 7 // 7 dias, 1000 milisegundos = 1 segundo * 60 = 1 minuto * 60 = 1 hora * 24 = 1 dia
                })
            }


            // 
            await knex('transactions').insert({
                id: crypto.randomUUID(),
                title,
                amount: type === 'credit' ? amount : amount * -1,
                session_id: sessionId
                // se for credit, ele vai ser positivo, se for debit, ele vai ser negativo
            }) // geralmente não fazemos retorno aqui 


            //HTTP codes
            // 1xx - informação
            // 2xx - sucesso
            // 3xx - redirecionamento
            // 4xx - erro do lado do cliente
            // 5xx - erro do lado do servidor

            return reply.status(201).send() // reply === resposta

            // anotar na maquina desse usuario o id da transação, para ele saber qual transação ele criou
        })

}
// ORM - Object Relational Mapping
