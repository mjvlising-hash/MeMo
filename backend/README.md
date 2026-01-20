## MeMo backend quickstart

### Requirements
- Node 18+ or 20+
- MongoDB running locally on 127.0.0.1:27017

### Setup
cd server
npm i

Create server/.env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/memo

Run
npm run dev

Health
GET http://127.0.0.1:4000/health

### Dev auth
All endpoints expect header
x-user-id: user_a

### Key endpoints
POST /scan
GET /connections
GET /chats

POST /chats/:id/messages
GET /chats/:id/messages

POST /chats/:id/bookings
PATCH /bookings/:id

GET /calendar?from=ISO&to=ISO
GET /bookings/:id/ics

### SocketIO
Connect with auth userId
Rooms: chat:{chatId}

Events
chat:join
chat:leave
message:send
typing:start
typing:stop
booking:propose
booking:respond

Server broadcasts
message:new
chat:typing
booking:updated
