import { expect, it, beforeAll, afterAll, describe } from 'vitest'
import request from 'supertest'
import { app } from '../src/app'
import { beforeEach } from 'vitest'

import { execSync } from 'node:child_process' // para executar comandos no terminal

//describe, crio um describe que representa um conjunto de testes, categorizar 

describe('Transactions routes', () => {

    beforeAll(async () => {
        execSync('npm run knex migrate:latest')

        await app.ready() //aguardar que meu app esteja pronto
    })

    afterAll(async () => {
        await app.close() //depois que meus testes finalizarem, fechar o servidor
    })

    beforeEach(() => {
        execSync('npm run knex migrate:rollback --all') // desfazer todas as migrações
        execSync('npm run knex migrate:latest')
    })


    //e2e - amigos - poucos e bons    
    // test e it sao os mesmos, it 'should be able to list transactions', async () => {}'
    // beforeEach(() => {
    //     execSync('npm run knex migrate:latest')
    // })

    it('should be able to create a new transaction', async () => {

        await request(app.server)
            .post('/transactions')
            .set('Cookie', 'sessionId=1223123')
            .send({
                title: 'New transaction',
                amount: 5000,
                type: 'credit'
            })
            .expect(201)

        // enunciado o que esse teste está disposto a fazer? fazer a chamada http p/ criar uma nova transação
        // validação do enunciado
        // const resposeStatusCode = 201
        //  expect(resposeStatusCode).toEqual(201) // espero que o codigo de resposta http, seja um 201 por exemplo
    })
    //only todo, and skip

    // jamais posso escrever um test que depende de um outro test


    it('should be able to create a new transaction', async () => {

        const createTransctionResponse = await request(app.server)
            .post('/transactions')
            .send({
                title: 'New transaction',
                amount: 5000,
                type: 'credit'
            }).expect(201)


        // enunciado o que esse teste está disposto a fazer? fazer a chamada http p/ criar uma nova transação
        // validação do enunciado
        // const resposeStatusCode = 201
        //  expect(resposeStatusCode).toEqual(201) // espero que o codigo de resposta http, seja um 201 por exemplo
        const cookies = createTransctionResponse.get('Set-Cookie')
        if (!cookies) {
            throw new Error('Expected response to include a Set-Cookie header')
        }

        const listTransactionsResponse = await request(app.server)
            .get('/transactions')
            .set('Cookie', cookies)
            .expect(200)

        expect(listTransactionsResponse.body.transactions).toEqual([
            expect.objectContaining({
                title: 'New transaction',
                amount: 5000
            }) // eu espero que exista um objeto contendo os dados da minha transação
        ])
    })

    // it('should be able to list all transactions', async () => {
    //     const listTransactionsResponse = await request(app.server)
    //         .get('/transactions')
    //         .set('Cookie', 'sessionId=1223123') // set vem da documentação setar um cabeçalho da requisição
    //         .expect(200)

    //     expect(listTransactionsResponse.body.transactions).toEqual([
    //        expect.objectContaining({
    //             title: 'New transaction',
    //             amount: 5000
    //        }) // eu espero que exista um objeto contendo os dados da minha transação
    //     ])
    // // })

    it('should be able to get a specific transaction', async () => {

        const createTransctionResponse = await request(app.server)
            .post('/transactions')
            .send({
                title: 'New transaction',
                amount: 5000,
                type: 'credit'
            }).expect(201)

        const cookies = createTransctionResponse.get('Set-Cookie')
        if (!cookies) {
            throw new Error('Expected response to include a Set-Cookie header')
        }

        const listTransactionsResponse = await request(app.server)
            .get('/transactions')
            .set('Cookie', cookies)
            .expect(200)

        const transactionId = listTransactionsResponse.body.transactions[0].id //pegar a primeira transação e pegar o id dela



        const getTransactionResponse = await request(app.server)
            .get(`/transactions/${transactionId}`) // http://localhost:3333/transactions')
            .set('Cookie', cookies)
            .expect(200)


        expect(getTransactionResponse.body.transaction).toEqual(
            expect.objectContaining({
                title: 'New transaction',
                amount: 5000
            })
        )
    })


       it('should be able to get the summary', async () => {

        const createTransctionResponse = await request(app.server)
            .post('/transactions')
            .send({
                title: 'Credit transaction',
                amount: 5000,
                type: 'credit'
            }).expect(201)


        // enunciado o que esse teste está disposto a fazer? fazer a chamada http p/ criar uma nova transação
        // validação do enunciado
        // const resposeStatusCode = 201
        //  expect(resposeStatusCode).toEqual(201) // espero que o codigo de resposta http, seja um 201 por exemplo
        const cookies = createTransctionResponse.get('Set-Cookie')
        if (!cookies) {
            throw new Error('Expected response to include a Set-Cookie header')
        }

        await request(app.server)
            .post('/transactions')
            .set('Cookie', cookies)
            .send({
                title: 'Debit transaction',
                amount: 2000,
                type: 'debit'
            }).expect(201)

        const summaryResponse = await request(app.server)
            .get('/transactions/summary')
            .set('Cookie', cookies)
            .expect(200)

        expect(summaryResponse.body.summary).toEqual({
            amount: 3000,
       }) 
  
       // diferença entre [] e {} === array e objeto.

    })
})

