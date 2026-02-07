"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/app.ts
var app_exports = {};
__export(app_exports, {
  app: () => app
});
module.exports = __toCommonJS(app_exports);

// src/database.ts
var import_knex = require("knex");

// src/env/index.ts
var import_dotenv = require("dotenv");
var import_zod = require("zod");
var runningTests = process.env.NODE_ENV === "test" || process.env.npm_lifecycle_event === "test" || process.env.VITEST === "true";
(0, import_dotenv.config)({ path: runningTests ? ".env.test" : ".env" });
var envSchema = import_zod.z.object({
  // qual que é o formato que eu vou receber de dados da nossa variavel de ambiente
  NODE_ENV: import_zod.z.enum(["development", "test", "production"]).default("production"),
  // enum = uma entre algumas opções, caso não seja enviada o valor default dela production
  DATABASE_URL: import_zod.z.string(),
  PORT: import_zod.z.number().default(3333)
});
var _env = envSchema.safeParse(process.env);
if (_env.success === false) {
  console.error("\u26A0\uFE0F Invalid environment variables", _env.error.format());
  throw new Error("Invalid environment variables");
}
var env = _env.data;

// src/database.ts
var config2 = {
  client: "sqlite3",
  connection: {
    filename: env.DATABASE_URL
    //database url pode ta preenchido ou pode estar vazio
  },
  useNullAsDefault: true,
  migrations: {
    extension: "ts",
    directory: "./db/migrations"
  }
};
var knex = (0, import_knex.knex)(config2);

// src/routes/transactions.ts
var import_zod2 = __toESM(require("zod"));
var import_node_crypto = __toESM(require("crypto"));

// src/middlewares/check-session-id-exists.ts
async function checkSessionIdExists(req, res) {
  const sessionId = req.cookies.sessionId;
  if (!sessionId) {
    return res.status(401).send({
      error: "Unauthorized"
    });
  }
}

// src/routes/transactions.ts
async function transactionRoutes(app2) {
  app2.get("/", {
    preHandler: [checkSessionIdExists]
    //preHandler, vão ser executados antes das rotas
  }, async (req, res) => {
    const { sessionId } = req.cookies;
    const transactions = await knex("transactions").where("session_id", sessionId).select();
    return { transactions };
  });
  app2.get(
    "/:id",
    {},
    async (req) => {
      const getTransactionParamsSchema = import_zod2.default.object({
        id: import_zod2.default.string().uuid()
      });
      const { id } = getTransactionParamsSchema.parse(req.params);
      const transaction = await knex("transactions").where({
        session_id: req.cookies.sessionId,
        id
      }).first();
      return { transaction };
    }
  );
  app2.get(
    "/summary",
    {
      preHandler: [checkSessionIdExists]
      //preHandler, vão ser executados antes das rotas
    },
    async (req) => {
      const { sessionId } = req.cookies;
      const summary = await knex("transactions").where("session_id", sessionId).sum("amount", { as: "amount" }).first();
      return { summary };
    }
  );
  app2.post("/", async (req, reply) => {
    req.body;
    const createTransactionBodySchema = import_zod2.default.object({
      title: import_zod2.default.string(),
      amount: import_zod2.default.number(),
      type: import_zod2.default.enum(["credit", "debit"])
      // enum = uma entre algumas opções, caso não seja enviada o valor default dela production
    });
    const { title, amount, type } = createTransactionBodySchema.parse(req.body);
    let sessionId = req.cookies.sessionId;
    if (!sessionId) {
      sessionId = (0, import_node_crypto.randomUUID)();
      reply.cookie("sessionId", sessionId, {
        path: "/",
        // qual endereço que ele vai aceitar, se eu coloco / ele aceita todas as rotas
        // expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 dias
        maxAge: 60 * 60 * 24 * 7
        // 7 dias, 1000 milisegundos = 1 segundo * 60 = 1 minuto * 60 = 1 hora * 24 = 1 dia
      });
    }
    await knex("transactions").insert({
      id: import_node_crypto.default.randomUUID(),
      title,
      amount: type === "credit" ? amount : amount * -1,
      session_id: sessionId
      // se for credit, ele vai ser positivo, se for debit, ele vai ser negativo
    });
    return reply.status(201).send();
  });
}

// src/app.ts
var import_cookie = __toESM(require("@fastify/cookie"));
var fastify = require("fastify");
var app = fastify();
app.register(import_cookie.default);
app.addHook("preHandler", async (req) => {
  console.log(`[${req.method}] ${req.url}`);
});
app.register(transactionRoutes, {
  prefix: "transactions"
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app
});
