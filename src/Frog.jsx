import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// const frogSprites = [
//   // Assuming you have 4 types of frog sprites
//   // These will be SVG or image paths later
//   "/frog-sprite-0.svg",
//   "/frog-sprite-1.svg",
//   "/frog-sprite-2.svg",
//   "/frog-sprite-3.svg",
// ];

function Frog({ initialX, initialY, initialDirection }) {
  const [position, setPosition] = useState({ x: initialX, y: initialY });
  const [velocity, setVelocity] = useState({ vx: 0, vy: 0 });
  const [hueRotate, setHueRotate] = useState('0deg');
  const [animationDelay, setAnimationDelay] = useState('0s');
  const [direction, setDirection] = useState(initialDirection); // Use initialDirection prop
  const [size, setSize] = useState(1); // New state for random size

  useEffect(() => {
    // Initial random velocity
    const initialVx = (Math.random() * 2 + 1) * (Math.random() < 0.5 ? 1 : -1); // 1 to 3 or -1 to -3
    const initialVy = (Math.random() - 0.5) * 4; // -2 to 2
    setVelocity({ vx: initialVx, vy: initialVy });

    // Set random size (10% larger or smaller)
    const randomSize = 0.9 + (Math.random() * 0.2); // Between 0.9 and 1.1
    setSize(randomSize);

    // No longer stopping movement, so remove setTimeout

    // Set random hue and animation delay
    const randomHue = `${Math.random() * 360}deg`;
    setHueRotate(randomHue);

    const randomDelay = `${Math.random() * 5}s`;
    setAnimationDelay(randomDelay);
  }, []); // Run only once on mount

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition(prevPosition => {
        let newX = prevPosition.x + velocity.vx;
        let newY = prevPosition.y + velocity.vy;
        let newVx = velocity.vx;
        let newVy = velocity.vy;

        // Bounce off walls
        if (newX + 64 * size > window.innerWidth || newX < 0) {
          newVx *= -1;
          setDirection(newVx >= 0 ? 'right' : 'left');
        }
        if (newY + 64 * size > window.innerHeight || newY < 0) {
          newVy *= -1;
        }

        setVelocity({ vx: newVx, vy: newVy });
        return { x: newX, y: newY };
      });
    }, 50); // Update every 50ms

    return () => clearInterval(interval);
  }, [velocity, size]); // Re-run when velocity or size changes

  return (
    <motion.img
      src="/sapo-imagem-animada-0001.gif"
      alt="frog"
      className="absolute w-16 h-16 cursor-pointer"
      style={{
        top: position.y,
        left: position.x,
        filter: `hue-rotate(${hueRotate})`,
        animationDelay: animationDelay,
        transform: `scaleX(${direction === 'left' ? 1 : -1}) scale(${size})`, // Apply scale for size
        // animationPlayState should always be 'running' for the GIF itself
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 10 }}
    />
  );
}

export default Frog;