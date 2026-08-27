'use client';

import { useSocket } from "../context/SocketProvider";
import classes from "./page.module.css";
import React, { useState, useRef, useEffect } from "react";

export default function Page() {
  const { sendMessage, messages } = useSocket();
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed) return;

    sendMessage(trimmed);
    setInputMessage("");
    inputRef.current?.focus();
  };

  return (
    <main className={classes.container}>
      <div className={classes.chatWindow}>
        {/* Retro Window Header */}
        <div className={classes.windowHeader}>
          <div className={classes.windowTitle}>[ CHAT_WINDOW // CONSOLE ]</div>
          <div className={classes.windowControls}>[_] [X]</div>
        </div>

        {/* Message Feed */}
        <div className={classes.messagesArea}>
          <div className={classes.systemBanner}>
            * SYSTEM: CONNECTED TO REALTIME BROADCAST CHANNEL
          </div>

          {messages.length === 0 ? (
            <div className={classes.emptyNotice}>
              --- NO MESSAGES RECEIVED YET ---
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} className={classes.messageLine}>
                <span className={classes.promptSymbol}>&gt;</span>
                <span className={classes.messageBody}>{msg}</span>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className={classes.inputForm}>
          <div className={classes.inputPrefix}>&gt;</div>
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message and press Enter..."
            className={classes.textInput}
            autoFocus
          />
          <button type="submit" className={classes.sendBtn}>
            [ SEND ]
          </button>
        </form>
      </div>
    </main>
  );
}
