import React, { act } from 'react';
import '../src/css/active_status.css';
import { useEffect, useState} from 'react';
import socket from '../src/socket';


function ActiveStatus({setPlayer1Name, setPlayer2Name}) {

    const [allPlayers, setAllPlayers] = useState([]);
    const [loggedOutPlayer, setLoggedOutPlayer] = useState(null);
    var [currentPlayer, setCurrentPlayer] = useState(null);

      currentPlayer=localStorage.getItem('username');

    const handleResume = (player: any) => {
      // socket.emit('resume_game', { player });
      setPlayer1Name(currentPlayer);
      setPlayer2Name(player.username);
    };

    const handleNew = (player: any) => {
     const buttonName= document.getElementById(`new-${player.username}`)?.innerText;
     const active_list = document.getElementById("active-list");

     if(buttonName==="New"){
      socket.emit('new_game', { currentPlayer:currentPlayer, opponent:player.username });
      document.getElementById(`new-${player.username}`)?.style.setProperty('display', 'none');


        Array.from(active_list.children).forEach(element => {
        const btn = element.querySelector('button.new') as HTMLButtonElement | null;
        console.log("fff",btn,btn?.innerText,btn?.style.display)

        if(btn  && btn.innerText === "New" && btn.style.display === 'inline-block'){
          console.log("Disabling button:", btn);  
          btn.disabled = true;
          btn.style.backgroundColor = '#44515cff';
        }
      });

     }
     else if(buttonName === "Finish" ){
      socket.emit('finish_game', { currentPlayer:currentPlayer, opponent:player.username });
      document.getElementById(`new-${player.username}`)?.style.setProperty('display', 'inline-block');
      document.getElementById(`new-${player.username}`)!.innerText="New";


          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;

            if(btn  && btn.innerText === "New" && btn.style.display === 'inline-block'){
              console.log("Disabling button:", btn);  
              btn.disabled = false;
              btn.style.backgroundColor = '#2196f3';
            }
          });

     }

      // setTimeout(() => {
      //   document.getElementById(`new-${player.username}`)?.style.setProperty('display', 'block');
      // }, 5000);
      console.log("New button is clicked")

    };

    useEffect(() => {



      socket.on('game_accept_notice_send', (data) => {
        console.log("Game accepted notice received:");
        const opponentBtn = document.getElementById(`new-${data.opponent}`) as HTMLButtonElement | null;

        if (opponentBtn) {
          opponentBtn.style.display = 'inline-block';
          opponentBtn.innerText = "Finish";
        }

         const active_list = document.getElementById("active-list");
        // console.log("Active player list:", active_list);

          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;
            console.log("Button inside active list:", btn.innerText);
            if(btn  && btn.innerText === "New" && btn.style.display === 'inline-block'){
              console.log("Disabling button:", btn);  
              btn.disabled = true;
              btn.style.backgroundColor = '#44515cff';
            }
          });

      });


      socket.on('game_accept_notice_send_me', (data) => {

        console.log("Game accepted notice received for me:");

        if(document.getElementById(`new-${data.opponent}`)?.style.display === 'inline-block'){
          document.getElementById(`new-${data.opponent}`)!.innerText="Finish";
        }
        else{
          document.getElementById(`new-${data.opponent}`)?.style.setProperty('display', 'inline-block');
          document.getElementById(`new-${data.opponent}`)!.innerText="Finish";
        } 


        const active_list = document.getElementById("active-list");
          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;
            if(btn  && btn.innerText === "New" && btn.style.display === 'inline-block'){
              btn.disabled = true;
              btn.style.backgroundColor = '#44515cff';
            }
          });

      });

      socket.on('game_deny_notice_send', (data) => {
        console.log("ggGame denied notice received:");
        document.getElementById(`new-${data.opponent}`)?.style.setProperty('display', 'inline-block');
        const active_list = document.getElementById("active-list");
          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;
            console.log("ggG", btn?.innerText);
            if(btn?.innerText==="New"){
              console.log("ggG Found New button:", btn);
            }
            if(btn  && btn?.innerText !== "Finish" && btn?.style.display === 'inline-block'){
              btn.disabled = false;
              btn.style.backgroundColor = '#2196f3';
            }
          });
      });

      socket.on("game_no_response_notice_send", (data) => {
        document.getElementById(`new-${data.opponent}`)?.style.setProperty('display', 'inline-block');
        const active_list = document.getElementById("active-list");
          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;
            if(btn  && btn.innerText !== "Finish" && btn.style.display === 'inline-block'){
              btn.disabled = false;
              btn.style.backgroundColor = '#2196f3';
            }
          });
      });

    socket.on('user_signup_notice_send', (userData) => {
      setAllPlayers(userData.all_players);
      console.log("New user signed up:", userData.username);
  
    });

    socket.on('user_login_notice_send', (userData) => {
      setAllPlayers(userData.all_players);
      console.log("User logged in:", userData.username);
    });

    socket.on('user_logout_notice_send', (userData) => {
      setAllPlayers(userData.all_players);
      console.log("User logged out:", userData.username);
    });

    socket.on('player-list_response', (data) => {
      setAllPlayers(data.players);
      setCurrentPlayer(data.current_user);
      console.log("Received player list:", data);

    });

    socket.on('player-list_response_2', (data) => {
      setAllPlayers(data.players);
      console.log("Received player list:", data);

    });

    socket.on('finish_game_response', (data) => {
      document.getElementById(`new-${data.whoFinished}`)?.style.setProperty('display', 'inline-block');
      document.getElementById(`new-${data.whoFinished}`)!.innerText="New";
      console.log("Finish game response received for:", data.whoFinished, data.whoNotFinished);


        const active_list = document.getElementById("active-list");
          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;

            if(btn  && btn?.innerText === "New" && btn?.style.display === 'inline-block'){
              btn.disabled = false;
              btn.style.backgroundColor = '#2196f3';
            }
          });


    });


    socket.on("game_accept_notice_send_all", (data) => {
      console.log("ggGame accepted notice received for all:");
      // const { opponent, currentPlayer } = data;
      const btn1 = document.getElementById(`new-${data.currentPlayer}`) as HTMLButtonElement | null;
      const btn2 = document.getElementById(`new-${data.opponent}`) as HTMLButtonElement | null;
      const currentPlayer = localStorage.getItem('username');
      console.log("Game accepted notice received for all:", currentPlayer);
      if (btn1 && currentPlayer!==data.currentPlayer && currentPlayer!==data.opponent) {
        btn1.innerText = "Playing";
        btn1.disabled = true;
        btn1.style.backgroundColor = '#44515cff';
      }

      if (btn2 && currentPlayer!==data.currentPlayer && currentPlayer!==data.opponent) {
        btn2.innerText = "Playing";
        btn2.disabled = true;
        btn2.style.backgroundColor = '#44515cff';
      }


    });


    socket.on("finish_game_response_all", (data) => {
      const btn1 = document.getElementById(`new-${data.whoFinished}`) as HTMLButtonElement | null;
      const btn2 = document.getElementById(`new-${data.whoNotFinished}`) as HTMLButtonElement | null;
      console.log("Finish game response received for:", data.whoFinished, data.whoNotFinished);

      if (btn1) {
        btn1.innerText = "New";
        btn1.disabled = false;
        btn1.style.backgroundColor = '#2196f3';
      }

      if (btn2) {
        btn2.innerText = "New";
        btn2.disabled = false;
        btn2.style.backgroundColor = '#2196f3';
      }
    });


    socket.on("game_alive_response", (data) => {
      console.log("game_alive_response is call in active_status.tsx")
      if(!data.isAlive){
        const active_list = document.getElementById("active-list");
          Array.from(active_list.children).forEach(element => {
            const btn = element.querySelector('button.new') as HTMLButtonElement | null;
            console.log("fff",btn,btn?.innerText,btn?.style.display)
            if(btn  && btn?.innerText === "New" && btn?.style.display === 'inline-block'){
              btn.disabled = false;
              btn.style.backgroundColor = '#2196f3';
            }
          });
      }
    });

    return () => {
      socket.off('player-list_response');
    };
  }, []);




  return (
    <div >
      <h2>Active Now</h2>
      <div className="active-list" id="active-list">
        {allPlayers.map((player, index) =>{
          if(currentPlayer && player.username !== currentPlayer) {
          var bg_color= player.active ? '#08bc47ff' : '#ff0004ff';

          // if(newLoginPlayer && newLoginPlayer.username === player.username) {
          //   console.log("New login player inside div :", newLoginPlayer);
          //   bg_color = '#008cfeff'; 
          //   console.log("New login player bg color:", bg_color);
          // }

          // if(loggedOutPlayer && loggedOutPlayer.username === player.username) {
          //   console.log("Logged out player inside div :", loggedOutPlayer);
          //   bg_color = '#b32426'; // Highlight color for logged out user
          //   console.log("Logged out player bg color:", bg_color);
          // }

          return  (
            <div className="active-item" key={index} style={{ backgroundColor: bg_color }}>
              <span>{player.username}</span>
              <div>
                <button className="resume" id={`resume-${player.username}`} style={{ display: player.active && player.playedHistory.length > 0 ? 'inline-block' : 'none' }} onClick={() => handleResume(player)}>Resume</button>
                <button className="new" id={`new-${player.username}`} style={{ display: player.active ? 'inline-block' : 'none' }} onClick={() => handleNew(player)}>New</button>
              </div>
          </div>
        ) 
          }
})}
        {/* {newPlayer && (
          <div className="active-item" style={{ backgroundColor: '#aca100ff' }}>
            <span>{newPlayer}</span>
            <div>
              <button className="new">New</button>
            </div>
          </div>
        )} */}
      </div>
    </div>
  )
}

export default ActiveStatus;
