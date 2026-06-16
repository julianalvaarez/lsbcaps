'use client';

import { useState } from 'react';

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export default function StarsBackground() {
  const [stars] = useState(() =>
    Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      top: `${seededRandom(i * 7 + 1) * 100}%`,
      left: `${seededRandom(i * 13 + 3) * 100}%`,
      size: seededRandom(i * 3 + 5) * 2 + 1,
      duration: seededRandom(i * 11 + 7) * 3 + 2,
      delay: seededRandom(i * 17 + 9) * 3,
    }))
  );

  return (
    <div className="fixed inset-0 z-0 bg-black overflow-hidden pointer-events-none" aria-hidden="true">
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            position: 'absolute',
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            backgroundColor: 'white',
            borderRadius: '50%',
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
