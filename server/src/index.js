require("dotenv").config()

const http = require("http")
const { createApp } = require("./app")
const { connectDb } = require("./db")
const { createSocketServer } = require("./socket")
const { registerSocketHandlers } = require("./socket.handlers")

async function main() {
  const port = Number(process.env.PORT || 4000)
  const mongoUri = process.env.MONGO_URI

  if (!mongoUri) {
    throw new Error("Missing MONGO_URI, check server/.env")
  }

  const app = createApp()
  const httpServer = http.createServer(app)

  const io = createSocketServer(httpServer)
  registerSocketHandlers(io)

  httpServer.listen(port, "127.0.0.1", () => {
    console.log(`server listening on http://127.0.0.1:${port}`)
  })

  await connectDb(mongoUri)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
