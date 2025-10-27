import React from 'react';

const FrogCounter = ({ count }) => {
  return (
    <div className="absolute top-4 left-4 p-6 bg-green-500 text-white rounded-full shadow-xl text-3xl font-extrabold animate-bounce">
      Total de Sapos: {count}
    </div>
  );
};

export default FrogCounter;