import { FastifyInstance } from "fastify"
import { knex } from "../database"
import z, { date } from "zod"
import crypto, { randomUUID } from "node:crypto"
import { checkSessionIdExists } from "../middlewares/check-session-id-exists"

export async function Daily_Diet_API(app: FastifyInstance) { // todo plugin precisa ser uma função assincrona


    app.get('/', {
        preHandler: [checkSessionIdExists] //preHandler, vão ser executados antes das rotas
    }, async (req, res) => {

        const { sessionId } = req.cookies

        const daily_diet = await knex('daily_diet')
            .where('session_id', sessionId) // onde o id da sessão seja igual ao id da minha sessão
            .select()
        return { daily_diet } // retorno objeto e dentro vem transactions
    })

    // http://localhost:3333/transactions/1

    app.get('/:id',
        {
        }, async (req) => {


            const getDailyDietParamsSchema = z.object({
                id: z.string().uuid(),

            })

            const { id } = getDailyDietParamsSchema.parse(req.params)

            const daily_diet = await knex('daily_diet')
                .where({
                    session_id: req.cookies.sessionId,
                    id
                })
                .first()

            return { daily_diet }
        })


    app.get('/summary',
        {
            preHandler: [checkSessionIdExists] //preHandler, vão ser executados antes das rotas
        }, async (req) => {
            const { sessionId } = req.cookies

            const meals = await knex('daily_diet')
                .where('session_id', sessionId)
                .orderBy('date', 'asc') // ordernar por data


            let totalMeals = meals.length
            let totalInsideDiet = 0
            let totalOutsideDiet = 0
            let currentStreak = 0
            let bestStreak = 0

            for (const meal of meals) {

                if (meal.isOnDiet) {
                    totalInsideDiet++
                    currentStreak++

                    if (currentStreak > bestStreak) {
                        bestStreak = currentStreak
                    }

                } else {
                    totalOutsideDiet++
                    currentStreak = 0
                }

            }

            return {
                summary: {
                    totalMeals,
                    totalInsideDiet,
                    totalOutsideDiet,
                    bestStreak
                }
            }


        })




    app.post('/', async (req, reply) => {
        req.body

        const createDailyDietSchema = z.object({
            title: z.string(),
            description: z.string(),
            date: z.coerce.date(), // coerce === obrigar que seja uma data
            isOnDiet: z.boolean()
        })

        const { title, description, date, isOnDiet } = createDailyDietSchema.parse(req.body) //validando os meus dados do request body que são os dados vindo da requsição, para ver se eles bateem com o schema que eu criei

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
        await knex('daily_diet').insert({
            id: crypto.randomUUID(),
            title,
            description,
            date,
            isOnDiet,
            session_id: sessionId

        })


        //HTTP codes
        // 1xx - informação
        // 2xx - sucesso
        // 3xx - redirecionamento
        // 4xx - erro do lado do cliente
        // 5xx - erro do lado do servidor

        return reply.status(201).send() // reply === resposta

        // anotar na maquina desse usuario o id da transação, para ele saber qual transação ele criou
    })


    app.post('/user', async (req, reply) => {
        const createUserBodySchema = z.object({
            name: z.string(),
            email: z.string().email(),
            password: z.string().min(6)
        })
        const { name, email, password } = createUserBodySchema.parse(req.body)

        const user = await knex('users').insert({
            name,
            email,
            password
        })

        return reply.status(201).send()
    })


    app.put(':/id',
        {
            preHandler: [checkSessionIdExists] //preHandler, vão ser executados antes das rotas
        },
        async (req, reply) => {
            const { sessionId } = req.cookies

            // valida id
            const paramsSchema = z.object({
                id: z.string().uuid()
            })

            const { id } = paramsSchema.parse(req.params)

            // valida body
            const bodySchema = z.object({
                title: z.string(),
                description: z.string(),
                date: z.coerce.date(),
                isOnDiet: z.boolean()
            })

            const { title, description, date, isOnDiet } = bodySchema.parse(req.body)

            // update só se for dono
            await knex('daily_diet')
                .where({
                    id,
                    session_id: req.cookies.sessionId
                })
                .update({
                    title,
                    description,
                    date,
                    isOnDiet
                })

            return reply.status(204).send()
        })

    app.delete('/:id', {
        preHandler: [checkSessionIdExists]
    }, async (req, reply) => {

        const paramsSchema = z.object({
            id: z.string().uuid()
        })

        const { id } = paramsSchema.parse(req.params)

        await knex('daily_diet')
            .where({
                id,
                session_id: req.cookies.sessionId
            })
            .delete()

        return reply.status(204).send()
    })

}
// ORM - Object Relational Mapping
