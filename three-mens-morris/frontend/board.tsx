import { set } from 'mongoose';
import '../src/css/board.css';
import { useState, useEffect } from 'react';
import socket from '../src/socket';
import { now } from 'mongoose';
import '../src/css/notification.css'

var clickedNumber = 0;
  var allTurns = [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]];
  var lastSelectedRow = null;
  var lastSelectedCol = null;
  var cellId = null;
  var myName;
  var myScore = 0;
  var opponentScore = 0;
  var opponentName;
  var nowTurn;
  var updateTimer1=null;
  var updateTimer2=null;
  var time1;
  var time2;
  var gameOver=false;
  var theFirsrtPlayer;
  var isAliveInterval=null;


  console.log("OUTSIDE OF BOARD")





function Board({player1Name,player2Name,firstPlayer}) {

  const [winner, setWinner] = useState(null);
   myName = player1Name||"myName";
   opponentName = player2Name||"oppName";
   theFirsrtPlayer=firstPlayer;

   console.log("Player 1:", myName);
   console.log("Player 2:", opponentName);
   console.log("First Player:", firstPlayer);
  //  console.log("isAlive", isAlive);
   gameOver=false;

   if(!firstPlayer){
    clearInterval(isAliveInterval)
   }
 

   const checkAlive=()=>{ 
 
    isAliveInterval=setInterval(() => {
        socket.emit('check_alive', { myName, opponentName });
        //  console.log("Checking if game is alive...");
      
    }, 1000);
   }



   setTimeout(() => {
    if(firstPlayer && firstPlayer === myName && myScore===0 && opponentScore===0){
      // clearAll();
      console.log("cc: checkAlive called");
      checkAlive();
      document.getElementById("timer1Div")!.style.display="block";
      console.log("xx startTimer1 stopTimer2 from beginning");
      startTimer1();
      stopTimer2();
      document.getElementById("timer2Div")!.style.display="none";

    }
    else if(firstPlayer && firstPlayer !== myName && myScore===0 && opponentScore===0){
      // clearAll();
              console.log("cc: checkAlive called");
      checkAlive();
      document.getElementById("timer2Div")!.style.display="block";
      console.log("xx startTimer2 stopTimer1 from beginning");
      startTimer2();
      stopTimer1();
      document.getElementById("timer1Div")!.style.display="none"
    }
   }, 100);

  // const checkAlive=()=>{
  //   if(isAliveInterval!==null) return;
  //   isAliveInterval = setInterval(() => {
  //     if(gameOver){
  //       clearInterval(isAliveInterval);
  //       isAliveInterval=null;
  //       return;
  //     }
  //     console.log("Checking if game is alive");
  //     socket.emit("game_alive", { myName, opponentName });
  //   }, 5000);
  // }



 


  const checkValidPath = (startRow: number, startCol: number, endRow: number, endCol: number) => {
    if (startRow === endRow) {
      return Math.abs(startCol - endCol) === 1;
    } else if (startCol === endCol) {
      return Math.abs(startRow - endRow) === 1;
    } else if (Math.abs(startRow - endRow) === 1 && Math.abs(startCol - endCol) === 1 && ((startRow === 1 && startCol === 1) || (endRow === 1 && endCol === 1))) {
      return true;
    }
    return false;
  };


  const checkResult = (): boolean => {
    for (let i = 0; i < 3; i++) {
      if (allTurns[i][0] !== -1 && allTurns[i][0] === allTurns[i][1] && allTurns[i][1] === allTurns[i][2]) {
        return true;
      }
    }

    for (let i = 0; i < 3; i++) {
      if (allTurns[0][i] !== -1 && allTurns[0][i] === allTurns[1][i] && allTurns[1][i] === allTurns[2][i]) {
        return true
      }
    }

    if (allTurns[0][0] !== -1 && allTurns[0][0] === allTurns[1][1] && allTurns[1][1] === allTurns[2][2]) {
      return true;
    }
    if (allTurns[0][2] !== -1 && allTurns[0][2] === allTurns[1][1] && allTurns[1][1] === allTurns[2][0]) {
      return true;
    }

    return false;
  };


  const clearAll = () => {
    clickedNumber = 0;
    allTurns = [[-1, -1, -1], [-1, -1, -1], [-1, -1, -1]];
    lastSelectedRow = null;
    lastSelectedCol = null;
    cellId = null;

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        document.getElementById(`cell-${i * 3 + j}`)!.innerHTML = ``;
        document.getElementById(`cell-${i * 3 + j}`)!.style.background = 'rgba(255, 255, 255, 1)';
      }
    }

    for (let i = 0; i < 6; i++) {
      document.getElementById(`guti-${i}`)!.style.display = 'inline-block';
    }
  };


  const playLogic=(row:number,col:number)=>{



    cellId = row * 3 + col;
    console.log(`Cell ${cellId} clicked, click NUmber: ${clickedNumber}`);
    if(clickedNumber%2===0 && clickedNumber<6 && allTurns[row][col] === -1) {
      
      document.getElementById(`cell-${cellId}`)!.innerHTML = `<img src="../src/assets/first1.png" alt="Guti" />`;
      document.getElementById(`guti-${clickedNumber/2}`)!.style.display = 'none';
      allTurns[row][col] = 0;
      clickedNumber++;
      nowTurn=opponentName;
    } 
    else if(clickedNumber%2===1 && clickedNumber<6 && allTurns[row][col] === -1) {

      document.getElementById(`guti-${(clickedNumber-1)/2+3}`)!.style.display = 'none';
      document.getElementById(`cell-${cellId}`)!.innerHTML = `<img src="../src/assets/second1.png" alt="Guti" />`;
      allTurns[row][col] = 1;
      clickedNumber++;
      nowTurn=opponentName;
    }
    else if(lastSelectedRow===null && lastSelectedCol===null && clickedNumber>=6 && allTurns[row][col] === 0 && (clickedNumber/2)%2===1){
      document.getElementById(`cell-${row * 3 + col}`)!.style.background = 'rgba(150, 12, 12, 0.5)';
      lastSelectedRow = row;
      lastSelectedCol = col;
    }
    else if(lastSelectedRow !== null && lastSelectedCol !== null && clickedNumber>=6 && allTurns[row][col] === 0 && (clickedNumber/2)%2===1){
      console.log( `Last  Cell cell-${lastSelectedRow * 3 + lastSelectedCol} clicked`);
      document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.style.background = 'rgba(255, 255, 255, 1)';
      document.getElementById(`cell-${row * 3 + col}`)!.style.background = 'rgba(150, 12, 12, 0.5)';
      lastSelectedRow = row;
      lastSelectedCol = col;
    }
    else if(lastSelectedRow !== null && lastSelectedCol !== null && clickedNumber>=6 && allTurns[row][col] === -1 && (clickedNumber/2)%2===1){
      if(checkValidPath(lastSelectedRow, lastSelectedCol, row, col)) {
        document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.style.background = 'rgba(252, 252, 252, 1)';
        document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.innerHTML = ``;
        document.getElementById(`cell-${row * 3 + col}`)!.innerHTML = `<img src="../src/assets/first1.png" alt="Guti" />`;
        allTurns[lastSelectedRow][lastSelectedCol] = -1;
        allTurns[row][col] = 0;
        lastSelectedRow = null;
        lastSelectedCol = null;
        clickedNumber+=2;
        nowTurn=opponentName;
      }

    }
    else if(lastSelectedRow===null && lastSelectedCol===null && clickedNumber>=6 && allTurns[row][col] === 1 && (clickedNumber/2)%2===0){
      document.getElementById(`cell-${row * 3 + col}`)!.style.background = 'rgba(150, 12, 12, 0.5)';
      lastSelectedRow = row;
      lastSelectedCol = col;
    }
    else if(lastSelectedRow !== null && lastSelectedCol !== null && clickedNumber>=6 && allTurns[row][col] === 1 && (clickedNumber/2)%2===0){
      document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.style.background = 'rgba(255, 255, 255, 1)';
      document.getElementById(`cell-${row * 3 + col}`)!.style.background = 'rgba(150, 12, 12, 0.5)';
      lastSelectedRow = row;
      lastSelectedCol = col;
    }
    else if(lastSelectedRow !== null && lastSelectedCol !== null && clickedNumber>=6 && allTurns[row][col] === -1 && (clickedNumber/2)%2===0){
      if(checkValidPath(lastSelectedRow, lastSelectedCol, row, col)) {
        document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.style.background = 'rgba(252, 252, 252, 1)';
        document.getElementById(`cell-${lastSelectedRow * 3 + lastSelectedCol}`)!.innerHTML = ``;
        document.getElementById(`cell-${row * 3 + col}`)!.innerHTML = `<img src="../src/assets/second1.png" alt="Guti" />`;
        allTurns[lastSelectedRow][lastSelectedCol] = -1;
        allTurns[row][col] = 1;
        lastSelectedRow = null;
        lastSelectedCol = null;
        clickedNumber+=2;
        nowTurn=opponentName;
      }
    
    }

    console.log(`tt:send Cell ${cellId} clicked, click NUmber: ${clickedNumber}`);

   



  }






  const bot=()=>{
      var row: number;
        var col: number;
        console.log("Bot","click number:" , clickedNumber, "now Turn ",nowTurn,"myName",myName,"firstPlayer",theFirsrtPlayer);
        if(theFirsrtPlayer===myName||(clickedNumber===0 && firstPlayer===null)){
          //  console.log("Bot 1 if" , clickedNumber);
            if(clickedNumber<6){
              // console.log("Bot 2 if" , clickedNumber);
              for( row=0;row<3;row++){
              for( col=0;col<3;col++){
                // console.log("Bot inside for" , clickedNumber);
                if(allTurns[row][col]===-1){
                  // console.log("Bot inside allTurn" , clickedNumber);
                  playLogic(row,col);
                  socket.emit('cell_click', { row, col,  myName, opponentName });
                  stopTimer1();
                  document.getElementById("timer1Div")!.style.display="none";
                  document.getElementById("timer2Div")!.style.display="block";
                  startTimer2();
                  afterCheckResult();
                  return;
                }
              }
            }
          }
          else{
            // console.log("Bot clickNumber>=6", clickedNumber);
            for( row=0;row<3;row++){
              for( col=0;col<3;col++){
                // console.log("Bot is considering move to:", row, col, allTurns[row][col]);
                if(allTurns[row][col]===0){
                  // console.log("Bot is considering move to:", row, col);
                  var newRow:number;
                  var newCol:number;

                  for(newRow=0;newRow<3;newRow++){
                    for(newCol=0;newCol<3;newCol++){
                      if(allTurns[newRow][newCol]===-1){
                        if(checkValidPath(row,col,newRow,newCol)){
                          socket.emit('cell_click', { row, col,  myName, opponentName });
                          
                          stopTimer1();
                          playLogic(row,col);
                          var tempRow:number;
                          tempRow=newRow;
                          var tempCol:number;
                          tempCol=newCol;
                          setTimeout(() => {
                            console.log("Bot moving from:", row, col, "to:", newRow, newCol);
                            socket.emit('cell_click', { row: tempRow, col: tempCol,  myName, opponentName });
                            playLogic(tempRow,tempCol);
                            document.getElementById("timer1Div")!.style.display="none";
                            document.getElementById("timer2Div")!.style.display="block";
                            startTimer2();
                            afterCheckResult();
                          }, 1000);
                          return;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
      }
      else{
        // console.log("Bot 2 else" , clickedNumber);
          if(clickedNumber<6){
            for( row=0;row<3;row++){
              for( col=0;col<3;col++){
                if(allTurns[row][col]===-1){
                  playLogic(row,col);
                  socket.emit('cell_click', { row, col,  myName, opponentName });
                  stopTimer1();
                  document.getElementById("timer1Div")!.style.display="none";
                  document.getElementById("timer2Div")!.style.display="block";
                  startTimer2();
                  afterCheckResult();
                  return;
                }
              }
            }
          }
          else{
            for( row=0;row<3;row++){
              for( col=0;col<3;col++){
                if(allTurns[row][col]===1){
                  var newRow: number;
                  var newCol: number;

                  for(newRow=0;newRow<3;newRow++){
                    for(newCol=0;newCol<3;newCol++){
                      if(allTurns[newRow][newCol]===-1){
                        if(checkValidPath(row,col,newRow,newCol)){
                          socket.emit('cell_click', { row, col,  myName, opponentName });
                          playLogic(row,col);
                          stopTimer1();
                          var tempRow:number;
                          tempRow=newRow;
                          var tempCol:number;
                          tempCol=newCol;
                          setTimeout(() => {
                            console.log("Bot moving from:", row, col, "to:", newRow, newCol);
                            socket.emit('cell_click', { row: tempRow, col: tempCol,  myName, opponentName });

                            playLogic(tempRow,tempCol);
                            
                            document.getElementById("timer1Div")!.style.display="none";
                            document.getElementById("timer2Div")!.style.display="block";
                            startTimer2();
                            afterCheckResult();
                          }, 1000);
                          return;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
      }


  }







  const handleCellClick = (row: number, col: number) => {

    console.log(clickedNumber,firstPlayer,nowTurn)
    let a;

    if(clickedNumber==0 && firstPlayer===myName && firstPlayer!==null  ){
    socket.emit('cell_click', { row, col,  myName, opponentName });
    stopTimer1();
    document.getElementById("timer1Div")!.style.display="none";
    playLogic(row,col)
    document.getElementById("timer2Div")!.style.display="block";
    startTimer2();

    }
    else if(clickedNumber>0 && nowTurn===myName){
      a=clickedNumber;
    socket.emit('cell_click', { row, col,  myName, opponentName });
    playLogic(row,col)
    }

    afterCheckResult()

    if(firstPlayer!==null && clickedNumber>0 && a!==clickedNumber && gameOver===false){
      stopTimer1();
      document.getElementById("timer1Div")!.style.display="none";
      document.getElementById("timer2Div")!.style.display="block";
      startTimer2();
      }


  };


  const afterCheckResult=()=>{


     if(checkResult()) {
      document.getElementById('game-audio')?.setAttribute('src', '../public/game_win.wav');
      document.getElementById('game-audio')?.play();
      gameOver=true;
        stopTimer1();
        stopTimer2();
        document.getElementById("timer1Div")!.style.display="block";
        document.getElementById("timer2Div")!.style.display="block";
        timer1!.innerText = `00:00`;
        timer2!.innerText = `00:00`;

      socket.emit('game_won', { winner: myName, loser: opponentName });

      setTimeout(() => {
        myScore++;
        document.getElementById("myScore")!.innerText = myScore.toString();

      }, 400);
      setTimeout(() => {
        // alert(`${myName} wins!`);
        document.getElementById("notification")!.style.backgroundColor = 'rgba(6, 150, 11, 1)';

        setWinner('You win');
      clearAll()
      }, 500);

      return;
    } 

  }




  const startTimer1=()=>{
    console.log("Starting Timer 1");
    const timer1 = document.getElementById("timer1");
     time1 = 100;

    if(updateTimer1!==null) return;

     updateTimer1 = setInterval(() => {
      time1--;
      if(time1 < 0) {
        console.log("bot Time over for Timer 1");
             bot();
        for(let i=0;i<3;i++){
          console.log(allTurns[i]);
        }
   

        clearInterval(updateTimer1);
        updateTimer1=null;
        timer1!.innerText = `00:00`;
        return;
      }
      timer1!.innerText = `0${Math.floor(time1/10)}:${time1%10}`;
    }, 100);

  }

  const startTimer2=()=>{
    console.log("Starting Timer 2");
    const timer2 = document.getElementById("timer2");
     time2 = 100;

    if(updateTimer2!==null) return;

     updateTimer2 = setInterval(() => {
      time2--;
      if(time2 < 0) {
        clearInterval(updateTimer2);
        updateTimer2=null;
        timer2!.innerText = `00:00`;
        return;
      }
      timer2!.innerText = `0${Math.floor(time2/10)}:${time2%10}`;
    }, 100);

  }

  const stopTimer1=()=>{
    console.log("Stopping Timer 1");
    clearInterval(updateTimer1);
    updateTimer1=null;
    time1=100;
  }

  const stopTimer2=()=>{
    console.log("Stopping Timer 2");
    clearInterval(updateTimer2);
    updateTimer2=null;
    time2=100;
  }




  useEffect(() => {

    socket.on("cell_click_send", (data) => {
      const { row, col, myName, opponentName } = data;
      let a=clickedNumber;
      playLogic(row,col)

      console.log(`Cell clicked: ${row}, ${col} by ${data.myName}`);
      
      if(a!==clickedNumber){
          stopTimer2();
          document.getElementById("timer2Div")!.style.display="none";
          document.getElementById("timer1Div")!.style.display="block";
          startTimer1();
          nowTurn=data.opponentName;
      }
    

      
    
      
      console.log("nowTurn ",nowTurn)


    if(checkResult()) {
      document.getElementById('game-audio')?.setAttribute('src', '../public/game_lose.mp3');
      document.getElementById('game-audio')?.play();
      gameOver=true;
      stopTimer2();
      stopTimer1();
      document.getElementById("timer1Div")!.style.display="block";
      document.getElementById("timer2Div")!.style.display="block";
      timer1!.innerText = `00:00`;
      timer2!.innerText = `00:00`;
      setTimeout(() => {
        opponentScore++;
        document.getElementById("opponentScore")!.innerText = opponentScore.toString();
      }, 400);
      setTimeout(() => {
        // alert(`${data.myName} wins!`);
        // document.getElementById("winner")!.innerText = `${data.myName} wins the board!`;
        document.getElementById("notification")!.style.backgroundColor = 'rgba(197, 6, 19, 1)';
        setWinner(`${data.myName} wins`);
        clearAll();
      }, 500);
    }
    });
  }, []);


  useEffect(() => {
    socket.on("game_alive_response", (data) => {
      const { alive } = data;
      if (alive) {
        // console.log("Game is alive");
        // isAlive = true;
      } else {
        document.getElementById("notification")!.style.backgroundColor = 'rgba(166, 83, 0, 1)';
        setWinner(`${opponentName} is disconnected`);
        clearAll();
        console.log("gg Game is not alive");
        clearInterval(isAliveInterval);
        isAliveInterval=null;
        myName="myName";
        opponentName="myOpponent";
        firstPlayer=null;
        player1Name="myName";
        player2Name="myOpponent";
        stopTimer1();
        stopTimer2();
        // isAlive = false;
        document.getElementById("timer1Div")!.style.display="block";
        document.getElementById("timer2Div")!.style.display="block";
        document.getElementById("timer1")!.innerText = `10:00`;
        document.getElementById("timer2")!.innerText = `10:00`;
        myScore=0;
        opponentScore=0;

      }
    });
  }, []);


    useEffect(() => {
    if (winner) {
      const timer = setTimeout(() => {
        setWinner(null);
      }, 3000);

      return () => clearTimeout(timer); 
    }
  }, [winner]);


  useEffect(() => {
    socket.on("finish_game_response_me", (data) => {
        clearAll();
        console.log("gg Game is not alive");
        clearInterval(isAliveInterval);
        isAliveInterval=null;
        myName="myName";
        opponentName="myOpponent";
        firstPlayer=null;
        player1Name="myName";
        player2Name="myOpponent";
        stopTimer1();
        stopTimer2();
        // isAlive = false;
        document.getElementById("timer1Div")!.style.display="block";
        document.getElementById("timer2Div")!.style.display="block";
        document.getElementById("timer1")!.innerText = `10:00`;
        document.getElementById("timer2")!.innerText = `10:00`;
        myScore=0;
        opponentScore=0;
        document.getElementById("myScore")!.innerText = myScore.toString();
        document.getElementById("opponentScore")!.innerText = opponentScore.toString(); 
    });
  }, []);

  useEffect(() => {
    socket.on("finish_game_response", (data) => {
        clearAll();
        console.log("gg Game is not alive");
        clearInterval(isAliveInterval);
        isAliveInterval=null;
        myName="myName";
        opponentName="myOpponent";
        firstPlayer=null;
        player1Name="myName";
        player2Name="myOpponent";
        stopTimer1();
        stopTimer2();
        // isAlive = false;
        document.getElementById("timer1Div")!.style.display="block";
        document.getElementById("timer2Div")!.style.display="block";
        document.getElementById("timer1")!.innerText = `10:00`;
        document.getElementById("timer2")!.innerText = `10:00`;
        myScore=0;
        opponentScore=0;
        document.getElementById("myScore")!.innerText = myScore.toString();
        document.getElementById("opponentScore")!.innerText = opponentScore.toString(); 
    });
  }, []);







  return (
    <div >
      <div className="opponent-name">Opponent: {opponentName}</div>

      <div className="scoreboard">
        <div id="timer1Div" className="timer1">
          <div id="timer1">10:00</div>
        </div>
        <div className="score">
          <div id="myName">{myName}</div>
          <div id="myScore">{myScore}</div>
        </div>
        <div className="score">
          <div id="opponentName">{opponentName}</div>
          <div id="opponentScore">{opponentScore}</div>
        </div>
        <div id="timer2Div" className="timer2">
          <div id="timer2">10:00</div>
        </div>
      </div>

 
      <div className="board">


        <div className="lines-container">
          <div className="line horizontal top"></div>
          <div className="line horizontal middle"></div>
          <div className="line horizontal bottom"></div>
          
          <div className="line vertical left"></div>
          <div className="line vertical center"></div>
          <div className="line vertical right"></div>
          
          <div className="line diagonal main"></div>
          <div className="line diagonal anti"></div>
        </div>



        <div onClick={() => handleCellClick(0,0)} className="cell" id="cell-0"></div>
        <div onClick={() => handleCellClick(0,1)} className="cell" id="cell-1"></div>
        <div onClick={() => handleCellClick(0,2)} className="cell" id="cell-2"></div>
        <div onClick={() => handleCellClick(1,0)} className="cell" id="cell-3"></div>
        <div onClick={() => handleCellClick(1,1)} className="cell" id="cell-4"></div>
        <div onClick={() => handleCellClick(1,2)} className="cell" id="cell-5"></div>
        <div onClick={() => handleCellClick(2,0)} className="cell" id="cell-6"></div>
        <div onClick={() => handleCellClick(2,1)} className="cell" id="cell-7"></div>
        <div onClick={() => handleCellClick(2,2)} className="cell" id="cell-8"></div>
      </div>



      <div className="stored_guti">
        <div className="guti" ><img id="guti-0" src="../src/assets/first1.png" alt="Guti 0" /></div>
        <div className="guti" ><img id="guti-1" src="../src/assets/first2.png" alt="Guti 1" /></div>
        <div className="guti" ><img id="guti-2" src="../src/assets/first3.png" alt="Guti 2" /></div>
        <div className="guti" ><img id="guti-3" src="../src/assets/second1.png" alt="Guti 3" /></div>
        <div className="guti" ><img id="guti-4" src="../src/assets/second2.png" alt="Guti 4" /></div>
        <div className="guti" ><img id="guti-5" src="../src/assets/second3.png" alt="Guti 5" /></div>
      </div>
        <div style={{ display: winner ? 'block' : 'none' }} className="notifications">
            <div id="notification" className="notification">
              <p id="winner">{winner} the board!</p>
            </div>
        </div>
                  <audio id="game-audio">
            
          </audio>
    </div>
  )
}


export default Board;
