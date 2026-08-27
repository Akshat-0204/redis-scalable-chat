import "dotenv/config";
import { Server } from 'socket.io';
import { Redis } from "ioredis";

const REDIS_HOST = process.env.REDIS_HOST || "";
const REDIS_PORT = process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT, 10) : 24598;
const REDIS_USERNAME = process.env.REDIS_USERNAME || "default";
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || "";

if (!REDIS_HOST || !REDIS_PASSWORD) {
    console.warn("⚠️ REDIS_HOST or REDIS_PASSWORD is not set in environment variables.");
}

const pub = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
    username: REDIS_USERNAME,
    password: REDIS_PASSWORD,
    tls: {}
});

const sub = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
    username: REDIS_USERNAME,
    password: REDIS_PASSWORD,
    tls: {}
});

pub.on("error", (err) => console.error("Redis Pub Error:", err));
sub.on("error", (err) => console.error("Redis Sub Error:", err));

class SocketService{
    private _io : Server;

    constructor(){
        console.log("Init Socket");
        this._io = new Server({
            cors: {
                allowedHeaders: ['*'],
                origin : "*"
            }
        });
        sub.subscribe("MESSAGES");
    }


    public initListeners(){
        const io = this._io;
        console.log("initialize socket Listeners...");
        io.on("connect", (socket) => {
            console.log("New Socket Connected", socket.id);

            socket.on("event:message", async ({message}: {message: string}) => {
                console.log("New Message Received:", message);
                //we need to send this to redis
                await pub.publish("MESSAGES", JSON.stringify({message}));
            });
        });

        sub.on('message', (channel, message) => {
            if(channel === 'MESSAGES'){
                io.emit('message', message);
            }
        });
    }

    get io(){
        return this._io;
    }
}

export default SocketService;
