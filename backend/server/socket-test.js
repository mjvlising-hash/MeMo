const { io } = require("socket.io-client")

const CHAT_ID = "69652a5c1821d20cb54f685f"

const socket = io("http://127.0.0.1:4000", {
  auth: { userId: "user_a" }
})

socket.on("connect", () => {
  console.log("connected", socket.id)

  socket.emit("chat:join", { chatId: CHAT_ID })

  socket.on("message:new", (payload) => {
    console.log("message:new", payload.message.body)
  })

  socket.emit(
    "message:send",
    { chatId: CHAT_ID, clientMessageId: "sock1", type: "text", body: { text: "hello via socket" } },
    (ack) => {
      console.log("ack", ack)
      process.exit(0)
    }
  )
})
