// Cross-repo smoke: real Socket.IO connections, synthetic identities and presence.
// Build nestjs-core first. Does not start the API, Redis, worker or mobile app.
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { io } from "socket.io-client";

const backend = createRequire(new URL("../../FINDKIDS_CHORE-BE/package.json", import.meta.url));
const { Server } = backend("socket.io");
const { EventsGateway } = backend("./apps/nestjs-core/dist/src/modules/events/events.gateway");

test("family chat joins the broadcast room again after reconnect; direct events stay scoped", {timeout:10000}, async () => {
  const server = new Server();
  const {createServer} = await import("node:http");
  const http = createServer();
  server.attach(http);
  const gateway = new EventsGateway({
    decode: sub => ({sub}),
    verify: sub => ({sub, familyId: sub === "outsider" ? "other" : "demo"}),
  }, {}, {}, {get:async()=>"fixture", setPresence:async()=>{}, removePresence:async()=>{}}, {});
  gateway.server = server;
  const sockets = [];
  const next = (socket,event) => new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>{socket.off(event,onEvent);reject(new Error("Timed out: "+event));},2500);
    const onEvent = data => {clearTimeout(timer);resolve(data);};
    socket.once(event,onEvent);
  });
  try {
    server.on("connection", async socket => {
      await gateway.handleConnection(socket);
      socket.on("typing", payload=>gateway.handleTyping(payload,socket));
      socket.emit("joined");
    });
    await new Promise(resolve=>http.listen(0,"127.0.0.1",resolve));
    const connect = async sub => {
      const socket = io("http://127.0.0.1:"+http.address().port,{auth:{token:sub},autoConnect:false,transports:["websocket"]});
      sockets.push(socket);
      const ready=next(socket,"joined");socket.connect();await ready;
      return socket;
    };
    const parent=await connect("parent"), kid=await connect("kid"), outsider=await connect("outsider");
    const outside=[]; outsider.on("receive_message",m=>outside.push(m));
    const send = async (threadId,messageId) => {
      const delivered=next(kid,"receive_message");
      gateway.broadcastNewMessage(threadId,{messageId});
      assert.deepEqual(await delivered,{messageId,threadId});
    };
    await send("FAMILY_demo","before");
    kid.disconnect();
    const ready=next(kid,"joined");kid.connect();await ready;
    await send("FAMILY_demo","after");
    const typing=next(kid,"user_typing");
    parent.emit("typing",{threadId:"FAMILY_demo",isTyping:true});
    assert.deepEqual(await typing,{threadId:"FAMILY_demo",userId:"parent",isTyping:true});
    const read=next(parent,"message_status_update");
    gateway.broadcastMessageRead("FAMILY_demo","kid","after");
    assert.equal((await read).messageId,"after");
    await send("parent_kid","direct");
    // Marker to the outsider is ordered after all broadcasts above.
    const marker=next(outsider,"marker");server.emit("marker");await marker;
    assert.deepEqual(outside,[]);
  } finally {
    for(const socket of sockets) socket.disconnect();
    await new Promise(resolve=>server.close(resolve));
  }
});
