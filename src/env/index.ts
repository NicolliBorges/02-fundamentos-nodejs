// import 'dotenv/config' // automaticamente ler o arquivo .env e expor todos os valores dentro de uma variavel global, process.env
import { config } from 'dotenv' // automaticamente ler o arquivo .env e expor todos os valores dentro de uma variavel global, process.env

import { z } from 'zod' // criar um schema de validação, schema === formato de dado que eu quero

// development, test, production

const runningTests =
  process.env.NODE_ENV === 'test' ||
  process.env.npm_lifecycle_event === 'test' ||
  process.env.VITEST === 'true'

config({ path: runningTests ? '.env.test' : '.env' })

const envSchema = z.object({ // qual que é o formato que eu vou receber de dados da nossa variavel de ambiente
  NODE_ENV: z.enum(['development', 'test', 'production']).default('production'), // enum = uma entre algumas opções, caso não seja enviada o valor default dela production
  DATABASE_URL: z.string(), 
  PORT: z.number().default(3333)
})

const _env = envSchema.safeParse(process.env) // safeParse, é parecido com o parse, ele não dispara o erro se a informação estiver errada, ele retorna um objeto com os dados corretos e um booleano dizendo se ele foi ou nao bem sucedido.

if (_env.success === false){
    console.error('⚠️ Invalid environment variables', _env.error.format())
    
    throw new Error('Invalid environment variables')

}

export const env = _env.data

// export const env = envSchema.parse(process.env) 

// quando eu chamo o metodo parse, estamos pegando o Schema passando os dados que vem no processo.env e o zod vai fazer uma validação
// caso alguma informação não seja verdadeira o parse lança um erro. E o restante do codigo segue
