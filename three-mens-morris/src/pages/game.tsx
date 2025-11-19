import ActiveStatus from '../../frontend/active_status';
import Board from '../../frontend/board';
import '../css/game.css'; 
import '../css/notification.css';
import { useState, useEffect } from 'react';
import { Link, useNavigate,useLocation } from 'react-router-dom';
import socket from '../socket';
import { set } from 'mongoose';


const Game = ({ setUsername }) => {
  const location = useLocation();
  const  data  = location.state || "NONE";
  const userName=sessionStorage.getItem('username') 
  var localStorageName= localStorage.getItem('username');
  console.log("Username from sessionStorage:", userName);

  const [player1Name, setPlayer1Name] = useState(null);
  const [player2Name, setPlayer2Name] = useState(null);
  const [requests, setRequests] = useState<GameRequest[]>([]);
  const [firstPlayer, setFirstPlayer] = useState(null);




  // if(!userName) {
  //      window.location.href = '/';
  // }

  //   const preventRefresh = (e) => {
  //   e.preventDefault();
  //   e.returnValue = "data will get lost";
  //   return "data will get lost";
  // };


//   sessionStorage.setItem("isAlive", "true");


  window.addEventListener("beforeunload", () => {
  if (userName) {
    localStorage.removeItem("username");
    console.log("Removed username from localStorage on unload");
  }

  console.log("localStorageName:", localStorageName);
});


 


  const handleJoin = (req: GameRequest) => {
    socket.emit("accept_game", { opponentID: req.id, userName: userName, reqFrom: req.from });
    console.log("req", requests);
    requests.forEach(r => {
      if (r.id !== req.id) {
        socket.emit("deny_game",{ opponentID: r.id, userName: userName,currentPlayer:r.from })
      }
    });
    setRequests([]);
    setPlayer1Name(userName);
    setPlayer2Name(req.from);
    setFirstPlayer(req.from);
  };

  const handleDeny = (req: GameRequest) => {
    socket.emit("deny_game", { opponentID: req.id, userName: userName, reqFrom: req.from });
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
  };





  useEffect(() => {

    if(userName){
  localStorage.setItem("username", userName);
  console.log("Username from localStorage inside useEffect:", userName);
}


    // socket.on("iamlogin", (data) => {
    //   console.log("iamlogin");
    //   localStorage.setItem("username", userName);
    // });

    // socket.on("iamlogout", () => {
    //   console.log("iamlogout");
    //   localStorage.removeItem('username');
    // });

    socket.on("new_game_notice_send", (data) => {
      document.getElementById('game-audio')?.setAttribute('src', '../../public/game_request.wav');
      document.getElementById('game-audio')?.play();
      const id = data.currentPlayerID;
      const request = { id : id, from: data.currentPlayer,msg:" is requesting for a new game",btn:true };
      // console.log("New game request:", request);

      setRequests((prev) => [...prev, request]);

      setTimeout(() => {
        setRequests((prev) =>{
          const stillExits=prev.find((r)=>r.id===id);
          // console.log(stillExits)
          if(stillExits){
            console.log("no_response")
            socket.emit("no_response",{ opponentID: data.currentPlayerID, userName: userName,currentPlayer:data.currentPlayer })
          }
          return prev.filter((r) => r.id !== id);
        } );
      }, 5000);
    });


      socket.on('game_accept_notice_send', (data) => {
      document.getElementById('game-audio')?.setAttribute('src', '../../public/game_accept.wav');
      document.getElementById('game-audio')?.play();
        const request = { id: data.currentPlayerID, from: data.opponent,msg:" accepted your request.",btn:false };
        setRequests((prev) => [...prev, request]);
        setPlayer1Name(data.currentPlayer);
        setPlayer2Name(data.opponent);
        setFirstPlayer(data.currentPlayer);
        console.log("Game accepted:", data.opponent,data.currentPlayer);
      });

      socket.on('game_deny_notice_send', (data) => {
      document.getElementById('game-audio')?.setAttribute('src', '../../public/game_deny.mp3');
      document.getElementById('game-audio')?.play();
        const request = { id: data.currentPlayerID, from: data.opponent,msg:" denied your request." ,btn:false};
        setRequests((prev) => [...prev, request]);
        console.log("Game denied:", data.currentPlayer);
      });

      socket.on("game_no_response_notice_send", (data) => {
        const request = { id: data.currentPlayerID, from: data.opponent,msg:" missed your request." ,btn:false};
        setRequests((prev) => [...prev, request]);
      document.getElementById('game-audio')?.setAttribute('src', '../../public/game_missed.mp3');
      document.getElementById('game-audio')?.play();
      });


      socket.on('finish_game_response',(data) => {
      const request = { id: data.whoFinishedID, from: data.whoFinished,msg:" leaved the game." ,btn:false};
      setRequests((prev) => [...prev, request]);
      document.getElementById('game-audio')?.setAttribute('src', '../../public/game_missed.mp3');
      document.getElementById('game-audio')?.play();
      setFirstPlayer(null);
      });


      socket.on("game_alive_response", (data) => {
        if(!data.isAlive){
          setFirstPlayer(null);
        }
      });

      // socket.on("game_accept_notice_send_me", (data) => {
      //   setTimeout(() => {
      //     setFirstPlayer(null);
      //   }, 500);
        
      // })

      // socket.on("", (data) => {
      //   console.log("game_alive_response is call in game.tsx")
      //   if(!data.isAlive){
      //     setFirstPlayer(null);
      //   } 
      // });

      socket.on('finish_game_response_me',(data) => {
        setFirstPlayer(null);
      });


// const lastUnload = localStorage.getItem("lastUnload");
// if (lastUnload && Date.now() - lastUnload < 1000) {
//   console.log("This was a refresh");
// } else {
//   console.log("This was a close + reopen or new tab");
//   socket.emit('playerDisconnected', userName);
// }


    // const handleBeforeUnload = (e) => {
    //   sessionStorage.setItem('isClosing', 'true');
    //   setTimeout(() => {
    //     sessionStorage.removeItem('isClosing');
    //   }, 100); // Slight delay to ensure the flag is cleared on refresh
    //   e.preventDefault();
    //   e.returnValue = "data will get lost";
    // };

    // const handleUnload = () => {
    //   if (sessionStorage.getItem('isClosing') === 'true') {
    //    // navigator.sendBeacon(`${serverURL}${basePath}/logout`, '');
    //     console.log("User is leaving the game page");
    //     socket.emit('playerDisconnected', userName);
    //   }
    // };


    // window.addEventListener('beforeunload', handleBeforeUnload);
    // window.addEventListener('unload', handleUnload);

    // return () => {
    //   window.removeEventListener('beforeunload', handleBeforeUnload);
    //   window.removeEventListener('unload', handleUnload);
    // };



  //     window.addEventListener('beforeunload', (event) => {
  //       // localStorage.removeItem('username');
  //       //  window.location.replace('/game');
  //       console.log("User is leaving the game page");
  //   socket.emit('playerDisconnected', userName);
  // });
 
      setUsername(userName);
      console.log("Username from location state:",  userName);


  socket.emit('player-list', userName);

    document.title = 'Game';
  }, [data,setUsername]);



   if(localStorageName && localStorageName!==userName){
      //  window.location.href = '/';
          return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' ,color: 'white',background: 'black'}}>
          <div style={{ textAlign: 'center' }}>
            <h1>{localStorageName} is playing in another tab</h1>
          </div>
          
        </div>
      )
      
  }
  else if(!localStorageName && !userName){
    window.location.href = '/';
  }
  else{
    return (
      <> 
        <div className="container">
          <div className="left">
            <ActiveStatus setPlayer1Name={setPlayer1Name} setPlayer2Name={setPlayer2Name} />
          </div>
          <div className="right">
            <Board player1Name={player1Name} player2Name={player2Name} firstPlayer={firstPlayer} />
          </div>
        </div>
        <div className="notifications">
          {requests.map((req) => (
            <div key={req.id} className="notification">
              <p><b>{req.from}</b>{req.msg} </p>
              <div className="actions">
                <button style={ {display:req.btn ? "block" : "none"}} id="join" className="join" onClick={() => handleJoin(req)}>Join</button>
                <button style={ {display: req.btn ? "block" : "none"}} id="deny" className="deny" onClick={() => handleDeny(req)}>Deny</button>
              </div>
            </div>
          ))}
        </div>
          {/* <div style={{ display: winner ? 'block' : 'none' }} className="notifications">
              <div id="notification" className="notification">
                <p id="winner">{winner} the board!</p>
              </div>
          </div> */}


          <audio id="game-audio">
            
          </audio>
        </>
      )
  }
};

export default Game;
