import * as express from "express";
import * as http from "http";
import {Server} from "socket.io";
import userDataModel from "../src/databases/userDataModel";
import { connected } from "process";
import { Socket } from "socket.io-client";
import { AsyncLocalStorage } from "async_hooks";
import { on } from "events";
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://192.168.88.30:6200", 
  },
});

const connectedUsers = new Map<string, string>();
const onlineUsers = new Map<String, { socketID: String, isPendingClose: boolean }>();



io.on("connection",async (socket) => {
  console.log("✅ Client connected:", socket.id);


  socket.on("signup", async (data) => {
    console.log("New signup:", data);



    const username=data.username;
    const password=data.password;

    if(!connectedUsers.has(socket.id)) {
      connectedUsers.set(socket.id, username);
    }


    const is_exists= await userDataModel.findOne({ username:username });
    console.log("Checking if user exists:", is_exists);

    if (is_exists) {
      socket.emit("signup_response", { success: false, message: "Username already exists" });
      return;
    }

    const newUser = new userDataModel({ username, password, active: true });
    newUser.save()
      .then(async() => {
        socket.emit("signup_response", { success: true, message: "Signup successful" , username: username });
        const all_players= await userDataModel.find({}).select({ _id: 0, password: 0 ,__v:0}).sort({active:-1});
        socket.broadcast.emit("user_signup_notice_send", {username: username, all_players: all_players });
        connectedUsers.set(socket.id, username);
        socket.emit("c", { username: username });
      })
      .catch((error) => {
        console.error("Error saving user:", error);
        socket.emit("signup_response", { success: false, message: "Signup failed" });
      });
  });



  socket.on('login',async (data) => {
 

    const username=data.username;
    const password=data.password;

     if(!connectedUsers.has(socket.id)) {
      connectedUsers.set(socket.id, username);
     }

     console.log("Connected users:", connectedUsers);

    var user = await userDataModel.findOne({ username: username});

    if (!user) {
      console.log("1")
      socket.emit("login_response", { success: false, message: "User not found, Sign Up first" });
      return;
    }

    user = await userDataModel.findOne({ username: username, password: password });
    const isPasswordValid = user?.password === password;

    if (isPasswordValid) {
      console.log("2")
      socket.emit("login_response", { success: true, message: "Login successful" , username: username });
      await userDataModel.updateOne({ username: username }, { active: true });
      const all_players= await userDataModel.find({ }).select({ _id: 0, password: 0 ,__v:0}).sort({active:-1});
      socket.broadcast.emit("user_login_notice_send", {username: username, all_players: all_players });
      connectedUsers.set(socket.id, username);
      socket.emit("iamlogin", { username: username });
    } else {
      console.log("3")
      socket.emit("login_response", { success: false, message: "Wrong password" });
    }
  });


  socket.on("player-list", async (current_user) => {
    console.log("Player list request received:", current_user);
    await userDataModel.updateOne({ username: current_user }, { active: true });

    // Handle player list request
    const all_players= await userDataModel.find({ }).select({ _id: 0, password: 0 ,__v:0}).sort({active:-1});
    //emit all players without user
    socket.emit("player-list_response", { players: all_players,current_user:current_user });
    socket.broadcast.emit("player-list_response_2", { players: all_players });
    connectedUsers.set(socket.id, current_user);
  });

  // socket.on("playerDisconnected", async (username) => {
  //   console.log("User disconnected:      ", username);
  //   if (connectedUsers.has(socket.id)) {
  //     //connectedUsers.delete(socket.id);
  //     await userDataModel.updateOne({ username: username }, { active: false });
  //     socket.broadcast.emit("user_logout_notice_send", { username: username, playedHistory: [], active: false });
  //   }
  // });


  socket.on("new_game", (data) => {
    const { currentPlayer, opponent } = data;
    const opponentID = Array.from(connectedUsers.entries()).find(([key, value]) => value === opponent)?.[0] as string | undefined;
    const currentPlayerID = Array.from(connectedUsers.entries()).find(([key, value]) => value === currentPlayer)?.[0] as string | undefined;
    console.log("opponentID:", opponentID);
    console.log("New game request from", currentPlayer, "to", opponent);
    if (opponentID) {
        io.to(opponentID).emit("new_game_notice_send", { currentPlayer,currentPlayerID });
    }
    else{
      socket.emit("new_game_notice_send", { currentPlayer: "No user found" });
    }
    console.log("all connected sockets:", connectedUsers);
    console.log("all connected sockets:", Array.from(io.sockets.sockets.keys()));

  });


  socket.on("accept_game", (data) => {
    const { opponentID, userName ,reqFrom } = data;
    io.to(opponentID).emit("game_accept_notice_send", { opponent: userName , currentPlayer: reqFrom });
    socket.emit("game_accept_notice_send_me", { opponent: reqFrom , currentPlayer: userName });
    socket.broadcast.emit("game_accept_notice_send_all", { opponent: reqFrom , currentPlayer: userName });
  });


  socket.on("deny_game", (data) => {
    const { opponentID, userName ,reqFrom } = data;
    io.to(opponentID).emit("game_deny_notice_send", { opponent: userName , currentPlayer: reqFrom });
  });

  socket.on("no_response", (data) => {
    const { opponentID, userName ,reqFrom } = data;
    io.to(opponentID).emit("game_no_response_notice_send", { opponent: userName , currentPlayer: reqFrom });
  });

  socket.on("cell_click", (data) => {
    const { row, col, myName, opponentName } = data;
    const opponentID = Array.from(connectedUsers.entries()).find(([key, value]) => value === opponentName)?.[0] as string | undefined;
     if (opponentID) {
        io.to(opponentID).emit("cell_click_send", { row: 2-row, col: 2-col, myName, opponentName });
    }

    console.log(`Cell clicked: ${data.row}, ${data.col} by ${data.myName}`);
  });




  socket.on("check_alive", (data) => {
    const { myName, opponentName } = data;
    const found = Array.from(connectedUsers.entries()).find(([key, value]) => value === opponentName)?.[0] as string | undefined;
    if (!found) {
      socket.emit("game_alive_response", { alive: false });
      console.log("Opponent not found, emitting alive: false");
    } 
  });



  socket.on("finish_game",(data)=>{
    const opponentID = Array.from(connectedUsers.entries()).find(([key, value]) => value === data.opponent)?.[0] as string | string[] ;
    io.to(opponentID).emit("finish_game_response", { whoFinished:data.currentPlayer,whoNotFinished:data.opponent });
    socket.emit("finish_game_response_me", { whoFinished:data.currentPlayer,whoNotFinished:data.opponent,whoFinishedID:opponentID });
    socket.broadcast.emit("finish_game_response_all", { whoFinished:data.currentPlayer,whoNotFinished:data.opponent,whoFinishedID:opponentID });
  })

  socket.on("disconnect", async() => {

    const username = connectedUsers.get(socket.id);
    console.log("User disconnected:", username);
    if(username){
      await userDataModel.updateOne({ username: username }, { active: false });
      const all_players= await userDataModel.find({ }).select({ _id: 0, password: 0 ,__v:0}).sort({active:-1});
      socket.broadcast.emit("user_logout_notice_send", {username: username, all_players: all_players });
      socket.emit("iamlogout" );
    }
    connectedUsers.delete(socket.id);

  });
});



server.listen(6100, () => {
 console.log("✅ Server running on http://192.168.88.30:6100");
});
