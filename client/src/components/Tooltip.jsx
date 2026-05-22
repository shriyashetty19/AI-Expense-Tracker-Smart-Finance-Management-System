import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Tooltip = ({ children, text, position = 'top' }) => {
  const [show, setShow] = useState(false);

  const positions = {
    top: { bottom: '100%', left: '50%', x: '-50%', y: -10 },
    bottom: { top: '100%', left: '50%', x: '-50%', y: 10 },
    left: { right: '100%', top: '50%', y: '-50%', x: -10 },
    right: { left: '100%', top: '50%', y: '-50%', x: 10 },
  };

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: positions[position].y + (position === 'top' ? 5 : -5) }}
            animate={{ opacity: 1, scale: 1, y: positions[position].y }}
            exit={{ opacity: 0, scale: 0.95, y: positions[position].y + (position === 'top' ? 5 : -5) }}
            style={{ 
              position: 'absolute',
              ...positions[position],
              zIndex: 100,
            }}
            className="px-4 py-2 bg-[var(--text-primary)] text-[var(--bg-primary)] text-[11px] font-semibold uppercase tracking-[0.1em] rounded-xl whitespace-nowrap shadow-2xl pointer-events-none"
          >
            {text}
            {/* Simple arrow */}
            <div 
              className={`absolute w-2 h-2 bg-[var(--text-primary)] rotate-45 ${
                position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
                position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
                position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
                'left-[-4px] top-1/2 -translate-y-1/2'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tooltip;
