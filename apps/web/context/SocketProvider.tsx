'use client'

import React, { useCallback, useContext, useEffect, useState } from "react"
import { io, Socket } from "socket.io-client";
interface SocketProviderProps {
    children?: React.ReactNode;
}

interface ISocketContext{
    sendMessage: (msg : string) => any;
    messages : string[];

}

const SocketContext = React.createContext<ISocketContext | null>(null);

 export const useSocket = () => {
        const state = useContext(SocketContext);
        if(!state) throw new Error(`state is Undefined`);
        return state;
    }

export const SocketProvider: React.FC<SocketProviderProps> = ({children}) => {

    const [socket, setSocket] = useState<Socket>()
    const [messages, setMessages] = useState<string[]>([])

    const sendMessage : ISocketContext['sendMessage'] = useCallback((msg) => {
        console.log("Send Message", msg);
        if(socket){
            socket.emit('event:message', {message : msg});
        }
    }, [socket]);


    const onMessageRecieved = useCallback((msg : string) => {
        console.log("Message Received", msg);
        const {message} = JSON.parse(msg) as {message : string}
        setMessages(prev => [...prev, message]);
    }, []);

    useEffect(()=>{
        const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
        const _socket = io(socketUrl);
        _socket.on('message', onMessageRecieved);

        setSocket(_socket);
        return () => {
        _socket.disconnect();
        _socket.off('message', onMessageRecieved);
        setSocket(undefined);
        }

    },[])
    return (
        <SocketContext.Provider value={{sendMessage, messages}}>
            {children}
        </SocketContext.Provider>
    )
}