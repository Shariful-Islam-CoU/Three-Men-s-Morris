import {Link} from 'react-router-dom';
import '../src/css/header_nav.css';
import socket from '../src/socket';
import { useEffect,useState } from 'react';
import Game from '../src/pages/game';
import Login from '../src/pages/login';
import Signup from '../src/pages/signup';

const HeaderNav = ({ username }) => {
  console.log("HeaderNav username:", username);

    // const [username, setUsername] = useState('');
    
    // const handleChildValueChange = (newValue) => {
    //     setUsername(newValue);
    //   };

    const handleLogout = () => {
      //goto login page
      
      sessionStorage.removeItem('username');
      localStorage.removeItem('username');
      window.location.href = '/';
      //block go to game page
      window.location.replace('/');
      console.log("Logging out user:", username);
     // socket.emit('logout', { username });
    }

    const handleSignUp = () => {
      //goto signup page
      localStorage.removeItem('username');
      sessionStorage.removeItem('username');
      window.location.href = '/signup';
      
      window.location.replace('/signup');
      
      console.log("Signing up user:", username);
     // socket.emit('signup', { username });
    }

    return (
      <nav className='header-nav'>
        <div className='header-username'>{username}</div>
        <div className='header-title'>Three Men's Morris</div>
        <ul>

          <li style={{ display: username ? 'inline-block' : 'none', cursor: 'pointer' }} onClick={handleLogout}>Log out</li>
          <li style={{ display: username ? 'inline-block' : 'none', cursor: 'pointer' }} onClick={handleSignUp}>Sign Up</li>
          {/* <li><Link to="/game">Home</Link></li> */}
        </ul>
      </nav>
    );
}

export default HeaderNav;
