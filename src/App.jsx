import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from './store/useStore';
import useMultiplayer from './hooks/useMultiplayer';

// Components
import PhaserGame from './components/Map/PhaserGame';
import VideoCall from './components/VideoCall/VideoCall';
import FocusZone from './components/FocusZone/FocusZone';
import Whiteboard from './components/Whiteboard/Whiteboard';
import AISecretary from './components/AI/AISecretary';
import Header from './components/UI/Header';
import LoginModal from './components/UI/LoginModal';

import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playerColor, setPlayerColor] = useState('purple');
  const [isConnected, setIsConnected] = useState(false);

  const { user, setUser, focusMode, videoCall, whiteboard } = useStore();

  // Multiplayer hook
  const multiplayer = useMultiplayer(isConnected, {
    name: user.name,
    color: playerColor,
    position: user.position,
  });

  // 초기 로딩 시뮬레이션
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // 서버 연결 (사용자 로그인 후)
  useEffect(() => {
    if (isLoggedIn && user.name && !isConnected) {
      multiplayer.connect().then((connected) => {
        setIsConnected(connected);
        if (connected) {
          console.log('[App] Connected to multiplayer server');
        }
      }).catch(err => {
        console.error('[App] Failed to connect:', err);
        // Continue in offline mode
      });
    }

    return () => {
      if (isConnected) {
        multiplayer.disconnect();
      }
    };
  }, [isLoggedIn, user.name]);

  // 로그인 처리
  const handleLogin = (userData) => {
    // Avatar gradient를 Phaser 색상으로 매핑
    const colorMap = {
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)': 'purple',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)': 'pink',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)': 'blue',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)': 'green',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)': 'orange',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)': 'red',
    };

    const color = colorMap[userData.avatarGradient] || 'purple';
    setPlayerColor(color);

    setUser({
      name: userData.name,
      avatar: null,
      avatarGradient: userData.avatarGradient,
      status: 'online',
    });
    setIsLoggedIn(true);
  };

  // 로딩 화면
  if (isLoading) {
    return (
      <motion.div
        className="loading-screen"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="loading-content">
          <motion.div
            className="loading-logo"
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            🏠
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            MetaOffice
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            메타버스 공간을 준비하고 있습니다...
          </motion.p>
          <motion.div
            className="loading-bar"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.5 }}
          />
        </div>

        {/* Ambient Background */}
        <div className="ambient-bg">
          <div className="ambient-orb ambient-orb-1" />
          <div className="ambient-orb ambient-orb-2" />
          <div className="ambient-orb ambient-orb-3" />
        </div>
      </motion.div>
    );
  }

  // 로그인 전
  if (!isLoggedIn) {
    return <LoginModal isOpen={true} onLogin={handleLogin} />;
  }

  // 메인 앱
  return (
    <div className="app">
      {/* Ambient Background (visible behind Phaser) */}
      <div className="ambient-bg">
        <motion.div
          className="ambient-orb ambient-orb-1"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
        <motion.div
          className="ambient-orb ambient-orb-2"
          animate={{
            x: [0, -25, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
      </div>

      {/* Header */}
      <Header />

      {/* Main Phaser Game Area */}
      <main className="main-content phaser-content">
        <PhaserGame
          playerName={user.name}
          playerColor={playerColor}
        />
      </main>

      {/* Video Call Panel - overlays when in meeting room */}
      <VideoCall />

      {/* AI Secretary - only shows during video call */}
      <AISecretary />

      {/* Whiteboard Modal */}
      <AnimatePresence>
        {whiteboard.isOpen && <Whiteboard />}
      </AnimatePresence>

      {/* Focus Zone Overlay - takes over entire screen */}
      <AnimatePresence>
        {focusMode.isActive && <FocusZone />}
      </AnimatePresence>

      {/* Welcome Message */}
      <AnimatePresence>
        {isLoggedIn && (
          <WelcomeToast userName={user.name} />
        )}
      </AnimatePresence>
    </div>
  );
}

// 환영 토스트 컴포넌트
const WelcomeToast = ({ userName }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <motion.div
      className="welcome-toast"
      initial={{ opacity: 0, y: 50, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: -20, x: '-50%' }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <span className="welcome-emoji">👋</span>
      <div className="welcome-text">
        <strong>환영합니다, {userName}님!</strong>
        <span>WASD/방향키로 이동 | Shift로 달리기 | 회의실 입장 시 화상통화 시작</span>
      </div>
    </motion.div>
  );
};

export default App;
