import React from 'react';

export const AlbanianFlagBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* 1. Warm Crimson / Deep Red Base Gradient (removing pitch-black feeling) */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 50% 18%, rgba(220, 38, 38, 0.40) 0%, rgba(153, 27, 27, 0.28) 40%, rgba(18, 3, 3, 0.85) 75%),
            linear-gradient(to bottom, #1a0303 0%, #100202 45%, #080101 100%)
          `
        }}
      />

      {/* 2. Authentic Albanian Flag with boosted brightness & vibrancy */}
      <div 
        className="absolute inset-0 opacity-45 sm:opacity-55 transition-opacity mix-blend-screen"
        style={{
          backgroundImage: `url('/assets/aistudio/image_3cf40f10.png')`,
          backgroundPosition: 'center 8%',
          backgroundSize: 'min(780px, 86vw) auto',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* 3. Luminous Red & Coral Ambient Glows for rich warmth */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-red-600/30 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-28 left-1/4 w-[450px] h-[350px] bg-rose-600/25 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute top-28 right-1/4 w-[450px] h-[350px] bg-red-500/25 rounded-full blur-[110px] pointer-events-none" />

      {/* 4. Subtle Vignette for clean contrast without heavy blackness */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 50% 25%, rgba(0, 0, 0, 0.15) 0%, rgba(10, 2, 2, 0.50) 60%, rgba(5, 1, 1, 0.85) 95%),
            linear-gradient(to bottom, transparent 0%, rgba(10, 2, 2, 0.45) 50%, #080101 100%)
          `
        }}
      />

      {/* 5. Smooth Bottom Transition */}
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080101] via-[#080101]/80 to-transparent pointer-events-none" />
    </div>
  );
};
