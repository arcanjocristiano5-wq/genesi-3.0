
import React from 'react';

export const AtomIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="atom-gradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
        <stop offset="0%" style={{ stopColor: '#06b6d4', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#0e7490', stopOpacity: 1 }} />
      </radialGradient>
       <linearGradient id="electron-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#67e8f9' }} />
        <stop offset="100%" style={{ stopColor: '#06b6d4' }} />
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    
    <g transform="translate(100 100)">
      {/* Slow continuous rotation for a 3D effect */}
      <animateTransform 
        attributeName="transform" 
        type="rotate" 
        from="0 0 0" to="360 0 0" 
        dur="45s" 
        repeatCount="indefinite" 
      />

      {/* Orbits */}
      <ellipse cx="0" cy="0" rx="80" ry="30" stroke="#4b5563" strokeWidth="2" fill="none" transform="rotate(45)" />
      <ellipse cx="0" cy="0" rx="80" ry="30" stroke="#4b5563" strokeWidth="2" fill="none" transform="rotate(-45)" />
      <ellipse cx="0" cy="0" rx="80" ry="30" stroke="#4b5563" strokeWidth="2" fill="none" transform="rotate(0) scale(1, 0.4)" />

      {/* Pulsating Nucleus */}
      <g filter="url(#glow)">
        <circle cx="0" cy="0" r="25" fill="url(#atom-gradient)">
          <animate 
            attributeName="r" 
            values="24;26;24" 
            dur="4s" 
            repeatCount="indefinite"
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines="0.42 0 0.58 1; 0.42 0 0.58 1"
          />
        </circle>
      </g>
      
      {/* Electrons with glow */}
      <g filter="url(#glow)">
        <circle fill="url(#electron-gradient)" r="7">
          <animateMotion dur="4s" repeatCount="indefinite" path="M -56.56, -21.21 A 80 30 45 0 1 56.56, 21.21 A 80 30 45 0 1 -56.56, -21.21 Z" />
        </circle>
        <circle fill="url(#electron-gradient)" r="7">
          <animateMotion dur="5s" repeatCount="indefinite" path="M 56.56, -21.21 A 80 30 -45 0 1 -56.56, 21.21 A 80 30 -45 0 1 56.56, -21.21 Z" />
        </circle>
        <circle fill="url(#electron-gradient)" r="7">
          <animateMotion dur="6s" repeatCount="indefinite" path="M 80, 0 A 80 12 0 0 1 -80, 0 A 80 12 0 0 1 80, 0 Z" />
        </circle>
      </g>
    </g>
  </svg>
);
