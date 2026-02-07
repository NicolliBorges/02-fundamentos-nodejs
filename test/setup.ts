import { afterAll, beforeAll, beforeEach } from 'vitest'

import { knex } from '../src/database'

beforeAll(async () => {
  await knex.migrate.latest()
})

beforeEach(async () => {
  await knex('transactions').del()
})

afterAll(async () => {
  await knex.destroy()
})

