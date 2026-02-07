import { app } from './app'
import { env } from './env'

app
  .listen({
    port: env.PORT,
  })
  .then(() => {
    console.log('HTTP server running on http://localhost:3333')
  })


// funcionalida de plugins, plugins do fastify. Puglins === forma de gente separar pedacinhos da nossa aplicação em mais arquivos