

// // src/components/Game.jsx
// import React, { useEffect, useState, useRef } from "react";

// // Preload sounds
// const shootSound = new Audio("/sounds/shoot.mp3");
// const enemyMoveSound = new Audio("/sounds/enemy-move.mp3");

// const Game = () => {
//   const [playerX, setPlayerX] = useState(230);
//   const [bullets, setBullets] = useState([]);
//   const [enemies, setEnemies] = useState([]);
//   const [score, setScore] = useState(0);
//   const [gameOver, setGameOver] = useState(false);
//   const shootingRef = useRef(false);
//   const shootingInterval = useRef(null);

//   // Global listeners to ensure stopShooting fires if pointer/finger is released anywhere
//   useEffect(() => {
//     const handleGlobalUp = () => {
//       stopShooting();
//     };

//     window.addEventListener("mouseup", handleGlobalUp);
//     window.addEventListener("touchend", handleGlobalUp);

//     return () => {
//       window.removeEventListener("mouseup", handleGlobalUp);
//       window.removeEventListener("touchend", handleGlobalUp);
//     };
//   }, []);

//   // Keyboard controls
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (gameOver) return;

//       if (e.key === "ArrowLeft") moveLeft();
//       if (e.key === "ArrowRight") moveRight();
//       if (e.key === " ") startShooting();
//     };

//     const handleKeyUp = (e) => {
//       if (e.key === " ") stopShooting();
//     };

//     window.addEventListener("keydown", handleKeyDown);
//     window.addEventListener("keyup", handleKeyUp);
//     return () => {
//       window.removeEventListener("keydown", handleKeyDown);
//       window.removeEventListener("keyup", handleKeyUp);
//     };
//   }, [playerX, gameOver]);

//   // Shooting
//   const shoot = () => {
//     setBullets((prev) => [...prev, { x: playerX + 15, y: 440 }]);
//     try {
//       shootSound.currentTime = 0;
//       // play() returns a promise; swallow errors to avoid uncaught rejections
//       shootSound.play().catch(() => {});
//     } catch {
//       /* ignore audio errors */
//     }
//   };

//   const startShooting = () => {
//     if (gameOver) return; // guard: don't start when game over
//     if (shootingRef.current) return;
//     shootingRef.current = true;
//     shoot();
//     // If an interval already exists (shouldn't), clear first to be safe
//     if (shootingInterval.current) clearInterval(shootingInterval.current);
//     shootingInterval.current = setInterval(() => {
//       shoot();
//     }, 300);
//   };

//   const stopShooting = () => {
//     shootingRef.current = false;
//     if (shootingInterval.current) {
//       clearInterval(shootingInterval.current);
//       shootingInterval.current = null;
//     }
//   };

//   // cleanup on unmount to avoid stray intervals
//   useEffect(() => {
//     return () => {
//       if (shootingInterval.current) {
//         clearInterval(shootingInterval.current);
//         shootingInterval.current = null;
//       }
//     };
//   }, []);

//   // Movement
//   const moveLeft = () => setPlayerX((x) => Math.max(x - 20, 0));
//   const moveRight = () => setPlayerX((x) => Math.min(x + 20, 460));

//   // Bullets fly
//   useEffect(() => {
//     if (gameOver) return;
//     const interval = setInterval(() => {
//       setBullets((prev) =>
//         prev.map((b) => ({ ...b, y: b.y - 10 })).filter((b) => b.y > 0)
//       );
//     }, 50);
//     return () => clearInterval(interval);
//   }, [gameOver]);

//   // Enemies spawn
//   useEffect(() => {
//     if (gameOver) return;
//     const spawn = setInterval(() => {
//       setEnemies((prev) => [
//         ...prev,
//         { x: Math.random() * 460, y: 0, id: Date.now() },
//       ]);
//     }, 1500);
//     return () => clearInterval(spawn);
//   }, [gameOver]);

//   // Enemies move (speed up per 100 points)
//   useEffect(() => {
//     if (gameOver) return;
//     const level = Math.floor(score / 100);
//     const speed = Math.max(50, 200 - level * 20);

//     const interval = setInterval(() => {
//       setEnemies((prev) => {
//         try {
//           enemyMoveSound.currentTime = 0;
//           enemyMoveSound.play().catch(() => {});
//         } catch {
//           /* ignore audio errors */
//         }
//         return prev
//           .map((e) => ({ ...e, y: e.y + 5 }))
//           .filter((e) => e.y < 480);
//       });
//     }, speed);

//     return () => clearInterval(interval);
//   }, [gameOver, score]);

//   // Collision check
//   useEffect(() => {
//     if (gameOver) return;

//     setEnemies((prevEnemies) =>
//       prevEnemies.filter((enemy) => {
//         // Bullet hits
//         const hitByBullet = bullets.some(
//           (b) =>
//             b.x < enemy.x + 30 &&
//             b.x + 5 > enemy.x &&
//             b.y < enemy.y + 30 &&
//             b.y + 10 > enemy.y
//         );

//         if (hitByBullet) {
//           setScore((s) => s + 10);
//           setBullets((bs) =>
//             bs.filter(
//               (b) =>
//                 !(
//                   b.x < enemy.x + 30 &&
//                   b.x + 5 > enemy.x &&
//                   b.y < enemy.y + 30 &&
//                   b.y + 10 > enemy.y
//                 )
//             )
//           );
//           return false;
//         }

//         // Enemy hits player
//         const playerTouched =
//           enemy.y + 30 >= 440 && enemy.x < playerX + 40 && enemy.x + 30 > playerX;
//         if (playerTouched) {
//           setGameOver(true);
//           stopShooting();
//           return false;
//         }

//         return true;
//       })
//     );
//   }, [bullets, playerX, gameOver]);

//   // Restart
//   const restartGame = () => {
//     setScore(0);
//     setBullets([]);
//     setEnemies([]);
//     setPlayerX(230);
//     setGameOver(false);
//     stopShooting();
//   };

//   return (
//     <div className="flex flex-col items-center justify-center h-screen bg-gray-900 px-2">
//       <h1 className="text-lg sm:text-2xl md:text-3xl text-white text-center">
//         🚀 Kourkyls International School - Shooting Game
//       </h1>
//       <br />

//       {/* Game Area */}
//       <div className="relative bg-black w-full max-w-[500px] aspect-square overflow-hidden border-4 border-green-400">
//         {/* Score */}
//         <div className="absolute top-2 left-2 text-white">Score: {score}</div>

//         {/* Player (emoji shooter 👮) */}
//         <div className="absolute text-3xl" style={{ left: playerX, top: 440 }}>
//           👮
//         </div>

//         {/* Bullets */}
//         {bullets.map((b, i) => (
//           <div
//             key={i}
//             className="absolute w-2 h-5 bg-yellow-400"
//             style={{ left: b.x, top: b.y }}
//           />
//         ))}

//         {/* Enemies */}
//         {enemies.map((e) => (
//           <div
//             key={e.id}
//             className="absolute w-8 h-8 bg-red-500 rounded-full"
//             style={{ left: e.x, top: e.y }}
//           />
//         ))}

//         {/* Game Over */}
//         {gameOver && (
//           <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center text-white">
//             <h1 className="text-2xl sm:text-3xl font-bold mb-4">GAME OVER</h1>
//             <p className="mb-4">Final Score: {score}</p>
//             <button
//               onClick={restartGame}
//               className="px-4 py-2 bg-green-500 rounded hover:bg-green-600"
//             >
//               Restart
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Controls Section (Responsive) */}
//       {!gameOver && (
//         <div className="flex justify-between w-full max-w-[500px] mt-4">
//           {/* Shooting (Left) */}
//           <div className="flex flex-col items-center">
//             <p className="text-white text-sm sm:text-base mb-2">Shooting</p>
//             <button
//               onMouseDown={startShooting}
//               onMouseUp={stopShooting}
//               onTouchStart={startShooting}
//               onTouchEnd={stopShooting}
//               className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
//             >
//               🔫
//             </button>
//           </div>

//           {/* Controls (Right) */}
//           <div className="flex flex-col items-center">
//             <p className="text-white text-sm sm:text-base mb-2">Controls</p>
//             <div className="flex gap-4">
//               <button
//                 onMouseDown={moveLeft}
//                 onTouchStart={moveLeft}
//                 className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
//               >
//                 ◀️
//               </button>
//               <button
//                 onMouseDown={moveRight}
//                 onTouchStart={moveRight}
//                 className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
//               >
//                 ▶️
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Game;


















// src/components/Game.jsx
import React, { useEffect, useState, useRef } from "react";

// Preload sounds
const shootSound = new Audio("/sounds/shoot.mp3");
const enemyMoveSound = new Audio("/sounds/enemy-move.mp3");

const Game = () => {
  const [playerX, setPlayerX] = useState(230);
  const [bullets, setBullets] = useState([]);
  const [enemies, setEnemies] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameHeight, setGameHeight] = useState(500); // dynamic height
  const shootingRef = useRef(false);
  const shootingInterval = useRef(null);
  const gameAreaRef = useRef(null);

  // Track game area height for responsive bottom position
  useEffect(() => {
    if (gameAreaRef.current) {
      const resizeObserver = new ResizeObserver(() => {
        setGameHeight(gameAreaRef.current.offsetHeight);
      });
      resizeObserver.observe(gameAreaRef.current);

      return () => resizeObserver.disconnect();
    }
  }, []);

  // Global listeners to ensure stopShooting fires if pointer/finger is released anywhere
  useEffect(() => {
    const handleGlobalUp = () => {
      stopShooting();
    };

    window.addEventListener("mouseup", handleGlobalUp);
    window.addEventListener("touchend", handleGlobalUp);

    return () => {
      window.removeEventListener("mouseup", handleGlobalUp);
      window.removeEventListener("touchend", handleGlobalUp);
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameOver) return;

      if (e.key === "ArrowLeft") moveLeft();
      if (e.key === "ArrowRight") moveRight();
      if (e.key === " ") startShooting();
    };

    const handleKeyUp = (e) => {
      if (e.key === " ") stopShooting();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [playerX, gameOver]);

  // Shooting
  const shoot = () => {
    setBullets((prev) => [
      ...prev,
      { x: playerX + 15, y: gameHeight - 60 }, // dynamic Y
    ]);
    try {
      shootSound.currentTime = 0;
      shootSound.play().catch(() => {});
    } catch {}
  };

  const startShooting = () => {
    if (gameOver) return;
    if (shootingRef.current) return;
    shootingRef.current = true;
    shoot();
    if (shootingInterval.current) clearInterval(shootingInterval.current);
    shootingInterval.current = setInterval(() => {
      shoot();
    }, 300);
  };

  const stopShooting = () => {
    shootingRef.current = false;
    if (shootingInterval.current) {
      clearInterval(shootingInterval.current);
      shootingInterval.current = null;
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (shootingInterval.current) {
        clearInterval(shootingInterval.current);
        shootingInterval.current = null;
      }
    };
  }, []);

  // Movement
  const moveLeft = () => setPlayerX((x) => Math.max(x - 20, 0));
  const moveRight = () => setPlayerX((x) => Math.min(x + 20, 460));

  // Bullets fly
  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setBullets((prev) =>
        prev.map((b) => ({ ...b, y: b.y - 10 })).filter((b) => b.y > 0)
      );
    }, 50);
    return () => clearInterval(interval);
  }, [gameOver]);

  // Enemies spawn
  useEffect(() => {
    if (gameOver) return;
    const spawn = setInterval(() => {
      setEnemies((prev) => [
        ...prev,
        { x: Math.random() * 460, y: 0, id: Date.now() },
      ]);
    }, 1500);
    return () => clearInterval(spawn);
  }, [gameOver]);

  // Enemies move (speed up per 100 points)
  useEffect(() => {
    if (gameOver) return;
    const level = Math.floor(score / 100);
    const speed = Math.max(50, 200 - level * 20);

    const interval = setInterval(() => {
      setEnemies((prev) => {
        try {
          enemyMoveSound.currentTime = 0;
          enemyMoveSound.play().catch(() => {});
        } catch {}
        return prev
          .map((e) => ({ ...e, y: e.y + 5 }))
          .filter((e) => e.y < gameHeight - 20);
      });
    }, speed);

    return () => clearInterval(interval);
  }, [gameOver, score, gameHeight]);

  // Collision check
  useEffect(() => {
    if (gameOver) return;

    setEnemies((prevEnemies) =>
      prevEnemies.filter((enemy) => {
        // Bullet hits
        const hitByBullet = bullets.some(
          (b) =>
            b.x < enemy.x + 30 &&
            b.x + 5 > enemy.x &&
            b.y < enemy.y + 30 &&
            b.y + 10 > enemy.y
        );

        if (hitByBullet) {
          setScore((s) => s + 10);
          setBullets((bs) =>
            bs.filter(
              (b) =>
                !(
                  b.x < enemy.x + 30 &&
                  b.x + 5 > enemy.x &&
                  b.y < enemy.y + 30 &&
                  b.y + 10 > enemy.y
                )
            )
          );
          return false;
        }

        // Enemy hits player
        const playerTouched =
          enemy.y + 30 >= gameHeight - 60 &&
          enemy.x < playerX + 40 &&
          enemy.x + 30 > playerX;
        if (playerTouched) {
          setGameOver(true);
          stopShooting();
          return false;
        }

        return true;
      })
    );
  }, [bullets, playerX, gameOver, gameHeight]);

  // Restart
  const restartGame = () => {
    setScore(0);
    setBullets([]);
    setEnemies([]);
    setPlayerX(230);
    setGameOver(false);
    stopShooting();
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 px-2">
      <h1 className="text-lg sm:text-2xl md:text-3xl text-white text-center">
        🚀 Kourkyls International School - Shooting Game
      </h1>
      <br />

      {/* Game Area */}
      <div
        ref={gameAreaRef}
        className="relative bg-black w-full max-w-[500px] aspect-square overflow-hidden border-4 border-green-400"
      >
        {/* Score */}
        <div className="absolute top-2 left-2 text-white">Score: {score}</div>

        {/* Player (emoji shooter 👮) */}
        <div
          className="absolute text-3xl"
          style={{ left: playerX, top: gameHeight - 60 }}
        >
          👮
        </div>

        {/* Bullets */}
        {bullets.map((b, i) => (
          <div
            key={i}
            className="absolute w-2 h-5 bg-yellow-400"
            style={{ left: b.x, top: b.y }}
          />
        ))}

        {/* Enemies */}
        {enemies.map((e) => (
          <div
            key={e.id}
            className="absolute w-8 h-8 bg-red-500 rounded-full"
            style={{ left: e.x, top: e.y }}
          />
        ))}

        {/* Game Over */}
        {gameOver && (
          <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center text-white">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4">GAME OVER</h1>
            <p className="mb-4">Final Score: {score}</p>
            <button
              onClick={restartGame}
              className="px-4 py-2 bg-green-500 rounded hover:bg-green-600"
            >
              Restart
            </button>
          </div>
        )}
      </div>

      {/* Controls Section */}
      {!gameOver && (
        <div className="flex justify-between w-full max-w-[500px] mt-4">
          {/* Shooting (Left) */}
          <div className="flex flex-col items-center">
            <p className="text-white text-sm sm:text-base mb-2">Shooting</p>
            <button
              onMouseDown={startShooting}
              onMouseUp={stopShooting}
              onTouchStart={startShooting}
              onTouchEnd={stopShooting}
              className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
            >
              🔫
            </button>
          </div>

          {/* Controls (Right) */}
          <div className="flex flex-col items-center">
            <p className="text-white text-sm sm:text-base mb-2">Controls</p>
            <div className="flex gap-4">
              <button
                onMouseDown={moveLeft}
                onTouchStart={moveLeft}
                className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
              >
                ◀️
              </button>
              <button
                onMouseDown={moveRight}
                onTouchStart={moveRight}
                className="text-2xl sm:text-3xl px-4 py-2 bg-gray-700 rounded-lg text-white"
              >
                ▶️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Game;
