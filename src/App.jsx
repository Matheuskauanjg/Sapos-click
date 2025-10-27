import { useState, useEffect, useRef } from 'react';
import { collection, doc, onSnapshot, runTransaction, getFirestore } from 'firebase/firestore';
import app from './firebase'; // Corrected import
import Frog from './Frog';
import FrogCounter from './FrogCounter';

const db = getFirestore(app);

function App() {
  const [totalFrogs, setTotalFrogs] = useState(0);
  const [frogs, setFrogs] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [localFrogsClicked, setLocalFrogsClicked] = useState(0); // Novo estado para cliques locais

  useEffect(() => {
    const docRef = doc(db, 'frogClicker', 'counts');
    const unsubscribe = onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setTotalFrogs(data.totalFrogs || 0);
      } else {
        console.log('No such document!');
        setTotalFrogs(0);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Generate frog positions based on totalFrogs
    const newFrogs = [];
    for (let i = 0; i < totalFrogs; i++) {
      newFrogs.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        direction: Math.random() < 0.5 ? 'left' : 'right',
      });
    }
    setFrogs(newFrogs);
  }, [totalFrogs]);

  // Novo useEffect para o timer de atualização do Firebase
  useEffect(() => {
    const updateFrogsInFirebase = async () => {
      if (localFrogsClicked === 0) return;

      const sfDocRef = doc(db, 'frogClicker', 'counts');

      try {
        await runTransaction(db, async (transaction) => {
          const sfDoc = await transaction.get(sfDocRef);
          if (!sfDoc.exists()) {
            transaction.set(sfDocRef, { totalFrogs: localFrogsClicked });
          } else {
            const newTotalFrogs = sfDoc.data().totalFrogs + localFrogsClicked;
            transaction.update(sfDocRef, { totalFrogs: newTotalFrogs });
          }
        });
        console.log('Transaction successfully committed with local clicks!');
        setLocalFrogsClicked(0); // Resetar o contador local após o commit
      } catch (e) {
        console.error('Transaction failed for local clicks: ', e);
      }
    };

    const interval = setInterval(updateFrogsInFirebase, 5000); // A cada 5 segundos

    return () => clearInterval(interval); // Limpar o intervalo ao desmontar o componente
  }, [localFrogsClicked]); // Dependência para garantir que o valor mais recente de localFrogsClicked seja usado

  const [isSoundOn, setIsSoundOn] = useState(false);
  const [splash, setSplash] = useState(null); // { x, y } for splash effect
  const backgroundMusicRef = useRef(null);
  const clickSoundRef = useRef(null);

  useEffect(() => {
    backgroundMusicRef.current = new Audio('/sounds/background_ambience.mp3'); // Placeholder
    backgroundMusicRef.current.loop = true;
    clickSoundRef.current = new Audio('/sounds/frog_click.mp3'); // Placeholder
  }, []);

  useEffect(() => {
    if (backgroundMusicRef.current) {
      if (isSoundOn) {
        backgroundMusicRef.current.play();
      } else {
        backgroundMusicRef.current.pause();
      }
    }
  }, [isSoundOn]);

  const toggleSound = () => {
    setIsSoundOn(prev => !prev);
  };

  const handleClick = async (e) => {
    // Não precisamos mais do isUpdating aqui, pois a atualização é assíncrona e em lote
    // if (isUpdating) return; 
    // setIsUpdating(true); 

    setLocalFrogsClicked(prev => prev + 1); // Incrementa o contador local
    setTotalFrogs(prev => prev + 1); // Atualiza o total exibido imediatamente para feedback visual

    // Capture click coordinates for splash effect
    setSplash({ x: e.clientX, y: e.clientY });
    setTimeout(() => setSplash(null), 300); // Remove splash after 300ms

    // A lógica de atualização do Firebase foi movida para o useEffect do timer
    // const sfDocRef = doc(db, 'frogClicker', 'counts');

    // try {
    //   await runTransaction(db, async (transaction) => {
    //     const sfDoc = await transaction.get(sfDocRef);
    //     if (!sfDoc.exists()) {
    //       transaction.set(sfDocRef, { totalFrogs: 1 });
    //       return 1;
    //     }
    //     const newTotalFrogs = sfDoc.data().totalFrogs + 1;
    //     transaction.update(sfDocRef, { totalFrogs: newTotalFrogs });
    //     return newTotalFrogs;
    //   });
    //   console.log('Transaction successfully committed!');
    // } catch (e) {
    //   console.error('Transaction failed: ', e);
    // } finally {
    //   setIsUpdating(false); 
    // }
    if (isSoundOn && clickSoundRef.current) {
      clickSoundRef.current.currentTime = 0; // Reset sound to play from start
      clickSoundRef.current.play();
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col" /* style={{ cursor: isUpdating ? 'not-allowed' : 'pointer' }} */>
      {/* Header */}
      <header className="bg-green-musgo text-contrast-white p-4 text-center text-2xl font-bold">
        <h1>Frog Clicker Deluxe 🐸</h1>
      </header>

      {/* Global Counter */}
      <div className="bg-green-limao text-black p-2 text-center text-xl">
        🐸 Contador Global: {totalFrogs}
      </div>

      {/* Main Game Area */}
      <div className="relative flex-grow" onClick={handleClick}>
        {splash && (
          <div
            className="splash-effect absolute rounded-full bg-contrast-white opacity-75"
            style={{
              left: splash.x,
              top: splash.y,
              transform: 'translate(-50%, -50%)',
            }}
          ></div>
        )}
        {frogs.map((frog) => (
          <Frog key={frog.id} initialX={frog.x} initialY={frog.y} initialDirection={frog.direction} />
        ))}
        {/* Bubbles */}
        {[...Array(9)].map((_, i) => (
          <div key={`bubble-${i}`} className="bubble"></div>
        ))}
        {/* Leaves */}
        {[...Array(9)].map((_, i) => (
          <div key={`leaf-${i}`} className="leaf"></div>
        ))}
      </div>

      {/* Footer */}
      <footer className="bg-brown-claro text-contrast-white p-4 flex justify-between items-center">
        <button
          className="p-2 rounded-full bg-lime-green text-contrast-white z-50"
          onClick={(e) => {
            e.stopPropagation(); // Evita que o clique no botão ative o handleClick do fundo
            toggleSound();
          }}
        >
          {isSoundOn ? '🔊' : '🔇'}
        </button>
        <span className="text-sm">Créditos 🧑‍💻</span>
      </footer>
    </div>
  );
}

export default App;
