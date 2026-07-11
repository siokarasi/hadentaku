import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const SuperHyperFlashyCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [isFever, setIsFever] = useState(false);
  const [shake, setShake] = useState(false);

  // 派手な効果音（ブラウザ制限のため、ユーザー操作後に再生可能）
  const playSound = (type) => {
    const frequencies = {
      click: 440,
      equal: 880,
      fever: 1320
    };
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequencies[type] || 440, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  const handleInput = (val) => {
    playSound('click');
    setShake(true);
    setTimeout(() => setShake(false), 50);
    
    if (display === '0') setDisplay(val);
    else setDisplay(display + val);
  };

  const calculate = () => {
    try {
      const result = eval(display).toString();
      setDisplay(result);
      
      // 射幸心判定
      if (result.includes('7') || result % 7 === 0) {
        triggerFever();
      } else {
        playSound('equal');
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    } catch {
      setDisplay('ERROR');
    }
  };

  const triggerFever = () => {
    setIsFever(true);
    playSound('fever');
    const end = Date.now() + 3000;

    const frame = () => {
      confetti({
        particleCount: 10,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff0000', '#ffd700', '#ffffff']
      });
      confetti({
        particleCount: 10,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff0000', '#ffd700', '#ffffff']
      });

      if (Date.now() < end) requestAnimationFrame(frame);
      else setIsFever(false);
    };
    frame();
  };

  return (
    <div style={styles.container}>
      {/* 背景の流れるネオン */}
      <div style={styles.bgAnimation}></div>

      <motion.div 
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        style={{...styles.calcBody, borderColor: isFever ? '#ff00ff' : '#00ffff'}}
      >
        {/* ディスプレイ部分 */}
        <div style={styles.displayWrapper}>
          <div style={styles.feverText}>
            {isFever ? "🔥 FEVER MODE 🔥" : "SUPER CALCULATOR"}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={display}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{
                ...styles.display,
                color: isFever ? '#ff0055' : '#00ff00',
                textShadow: isFever ? '0 0 20px #fff' : '0 0 10px #00ff00'
              }}
            >
              {display}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ボタン類 */}
        <div style={styles.buttonGrid}>
          {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', 'C', '=', '+'].map((btn) => (
            <motion.button
              key={btn}
              whileHover={{ scale: 1.1, brightness: 1.5 }}
              whileTap={{ scale: 0.9, rotate: btn === '=' ? 360 : 0 }}
              onClick={() => {
                if (btn === '=') calculate();
                else if (btn === 'C') setDisplay('0');
                else handleInput(btn);
              }}
              style={{
                ...styles.button,
                background: btn === '=' ? 'linear-gradient(45deg, #ff0000, #ffd700)' : 
                            btn === 'C' ? '#333' : 'linear-gradient(145deg, #222, #444)',
                boxShadow: isFever ? '0 0 15px #ffd700' : '0 5px #000'
              }}
            >
              {btn}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* 特殊演出用オーバーレイ */}
      {isFever && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: [0, 0.5, 0] }} 
          transition={{ repeat: Infinity, duration: 0.1 }}
          style={styles.flashOverlay} 
        />
      )}

      <style>{`
        @keyframes bgMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    overflow: 'hidden',
    position: 'relative',
    fontFamily: '"Orbitron", sans-serif',
  },
  bgAnimation: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
    backgroundSize: '400% 400%',
    animation: 'bgMove 5s ease infinite',
    opacity: 0.3,
    zIndex: 0,
  },
  calcBody: {
    position: 'relative',
    zIndex: 1,
    background: '#111',
    padding: '30px',
    borderRadius: '20px',
    border: '5px solid #00ffff',
    boxShadow: '0 0 50px rgba(0, 255, 255, 0.5)',
  },
  displayWrapper: {
    background: '#000',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '20px',
    textAlign: 'right',
    border: '2px solid #333',
    minWidth: '300px',
  },
  feverText: {
    fontSize: '12px',
    color: '#fff',
    textAlign: 'center',
    marginBottom: '5px',
    letterSpacing: '2px',
    fontWeight: 'bold',
  },
  display: {
    fontSize: '48px',
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  buttonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '15px',
  },
  button: {
    padding: '20px',
    fontSize: '24px',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    fontWeight: 'bold',
    textShadow: '1px 1px 2px #000',
  },
  flashOverlay: {
    position: 'fixed',
    top: 0, left: 0, width: '100%', height: '100%',
    backgroundColor: '#fff',
    pointerEvents: 'none',
    zIndex: 10,
  }
};

export default SuperHyperFlashyCalculator;