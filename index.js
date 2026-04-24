// import http from 'http';
// import { Server } from 'socket.io';
// import path from 'path';
// import express from 'express';

// async function main(){
//     const app=express();
//     app.use(express.static(path.resolve('./public')))

//     const server=http.createServer(app);
//     const io=new Server();

    

//     io.attach(server);     // io server ko main server se attach kar diya
    
//     server.listen(1905,()=>{
//         console.log(`Http server is running on port 1905`);
//     })

// }
// main();





import http from 'http';
import { Server } from 'socket.io';
import path from 'path';
import express from 'express';

async function main() {
    const app = express();
    app.use(express.static(path.resolve('./public')));

    const server = http.createServer(app);
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // Track connected users
    const users = {};

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // Assign a random username/color
        const userNum = Object.keys(users).length + 1;
        users[socket.id] = {
            id: socket.id,
            name: `User ${userNum}`,
            color: getColor(userNum)
        };

        // Notify everyone of new user
        io.emit('user-joined', {
            user: users[socket.id],
            onlineCount: Object.keys(users).length
        });

        // Send chat message
        socket.on('chat-message', (message) => {
            if (!message || message.trim() === '') return;
            io.emit('chat-message', {
                user: users[socket.id],
                message: message.trim(),
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
        });

        // Typing indicator
        socket.on('typing', (isTyping) => {
            socket.broadcast.emit('typing', {
                user: users[socket.id],
                isTyping
            });
        });

        // Disconnect
        socket.on('disconnect', () => {
            const user = users[socket.id];
            delete users[socket.id];
            io.emit('user-left', {
                user,
                onlineCount: Object.keys(users).length
            });
            console.log(`User disconnected: ${socket.id}`);
        });
    });

    server.listen(1905, () => {
        console.log(`Http server is running on port 1905`);
    });
}

function getColor(num) {
    const colors = ['#4fc3f7', '#81c784', '#ffb74d', '#f06292', '#ce93d8', '#80cbc4', '#fff176'];
    return colors[(num - 1) % colors.length];
}

main();