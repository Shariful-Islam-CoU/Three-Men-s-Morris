import { useState } from 'react'
import './App.css'
import Login from '../src/pages/login.tsx'
import Game from '../src/pages/game.tsx'
import Signup from '../src/pages/signup.tsx'
import { BrowserRouter, Routes, Route,Navigate } from "react-router-dom";
import React from 'react';
import Header from '../frontend/header.tsx';
import HeaderNav from '../frontend/header_nav.tsx';


function App() {

  const [username, setUsername] = useState('');
  const userName=localStorage.getItem('username');
  console.log("App username from localStorage:", userName);

  return (
    <>
      <HeaderNav username={username} />
      <BrowserRouter>

        <Routes>
          <Route path="/" element={userName ? <Navigate to="/game" /> : <Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/game" element={<Game setUsername={setUsername} />} /> 
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App



