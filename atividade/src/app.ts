import fastify = require('fastify')
import { knex } from './database'
import cookie from '@fastify/cookie'
import { Daily_Diet_API } from './routes/Daily_Diet_API'

export const app = fastify()


app.register(cookie)



app.addHook('preHandler', async (req) => {
    console.log(`[${req.method}] ${req.url}`)
})

app.register(Daily_Diet_API, {
    prefix: 'meals'
})



