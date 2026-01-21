const { createMessage } = require("./services/message.service")
const { createBooking, updateBooking } = require("./services/booking.service")

function roomForChat(chatId) {
  return `chat:${chatId}`
}

function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    const userId = socket.data.userId

    socket.on("chat:join", async ({ chatId }) => {
      if (!chatId) return
      socket.join(roomForChat(String(chatId)))
      socket.emit("chat:system", { type: "joined", chatId: String(chatId) })
    })

    socket.on("chat:leave", async ({ chatId }) => {
      if (!chatId) return
      socket.leave(roomForChat(String(chatId)))
      socket.emit("chat:system", { type: "left", chatId: String(chatId) })
    })

    socket.on("typing:start", async ({ chatId }) => {
      if (!chatId) return
      socket.to(roomForChat(String(chatId))).emit("chat:typing", { userId, isTyping: true })
    })

    socket.on("typing:stop", async ({ chatId }) => {
      if (!chatId) return
      socket.to(roomForChat(String(chatId))).emit("chat:typing", { userId, isTyping: false })
    })

    socket.on("message:send", async (payload, ack) => {
      try {
        const chatId = String(payload?.chatId || "")
        const clientMessageId = payload?.clientMessageId ? String(payload.clientMessageId) : null
        const type = String(payload?.type || "")
        const body = payload?.body

        if (!chatId) throw new Error("Missing chatId")
        if (!type) throw new Error("Missing type")
        if (!body) throw new Error("Missing body")

        if (type !== "text") {
          throw new Error("Phase 3 only supports type text")
        }

        const msg = await createMessage({
          chatId,
          senderId: userId,
          type,
          body,
          clientMessageId
        })

        io.to(roomForChat(chatId)).emit("message:new", { message: msg })

        if (typeof ack === "function") {
          ack({ ok: true, message: msg })
        }
      } catch (err) {
        if (typeof ack === "function") {
          ack({ ok: false, error: err.message || "send failed" })
        }
      }
    })

    socket.on("booking:propose", async (payload, ack) => {
      try {
        const chatId = String(payload?.chatId || "")
        if (!chatId) throw new Error("Missing chatId")

        const out = await createBooking({
          chatId,
          userId,
          payload: payload?.bookingPayload
        })

        io.to(roomForChat(chatId)).emit("booking:updated", { booking: out.booking })
        io.to(roomForChat(chatId)).emit("message:new", { message: out.bookingMessage })

        if (typeof ack === "function") {
          ack({ ok: true, booking: out.booking })
        }
      } catch (err) {
        if (typeof ack === "function") {
          ack({ ok: false, error: err.message || "booking propose failed" })
        }
      }
    })

    socket.on("booking:respond", async (payload, ack) => {
      try {
        const bookingId = String(payload?.bookingId || "")
        const action = String(payload?.action || "")
        const patch = payload?.patch

        if (!bookingId) throw new Error("Missing bookingId")
        if (!action) throw new Error("Missing action")

        const out = await updateBooking({
          bookingId,
          userId,
          action,
          patch
        })

        io.to(roomForChat(String(out.booking.chatId))).emit("booking:updated", { booking: out.booking })
        io.to(roomForChat(String(out.booking.chatId))).emit("message:new", { message: out.bookingMessage })

        if (typeof ack === "function") {
          ack({ ok: true, booking: out.booking })
        }
      } catch (err) {
        if (typeof ack === "function") {
          ack({ ok: false, error: err.message || "booking respond failed" })
        }
      }
    })
  })
}

module.exports = { registerSocketHandlers }
