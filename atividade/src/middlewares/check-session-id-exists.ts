import { FastifyReply, FastifyRequest } from "fastify"

export async function checkSessionIdExists(req:FastifyRequest, res:FastifyReply){
    const sessionId = req.cookies.sessionId
        if(!sessionId){
            return res.status(401).send({
                error: 'Unauthorized'
            })
        }



                // .where('session_id', sessionId) // onde o id da sessão seja igual ao id da minha sessão

}
