const { Server } = require("socket.io")

function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  })

  io.use((socket, next) => {
    const userId =
      String(socket.handshake.auth?.userId || socket.handshake.headers["x-user-id"] || "").trim()

    if (!userId) {
      return next(new Error("Missing userId"))
    }

    socket.data.userId = userId
    return next()
  })

  return io
}

module.exports = { createSocketServer }
