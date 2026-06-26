import { motion } from 'framer-motion';

interface WiselyLogoProps {
  className?: string;
  color?: string;
  animated?: boolean;
}

// Six-petal hexagram mark for Wisely. Petals fade in opacity to suggest depth.
// When `animated`, each petal pulses in sequence — used while the agent is
// searching for brands.
export function WiselyLogo({ className, color = '#3B5BFF', animated = false }: WiselyLogoProps) {
  const petals = [
    { d: 'M14 0L22 6L14 12V0Z', baseOpacity: 0.95 },
    { d: 'M28 8V18L20 15L28 8Z', baseOpacity: 0.85 },
    { d: 'M28 24L20 29V20L28 24Z', baseOpacity: 0.75 },
    { d: 'M14 32L6 26L14 20V32Z', baseOpacity: 0.95 },
    { d: 'M0 24V14L8 17L0 24Z', baseOpacity: 0.85 },
    { d: 'M0 8L8 3V12L0 8Z', baseOpacity: 0.75 },
  ];

  return (
    <motion.svg
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      animate={animated ? { rotate: 360 } : undefined}
      transition={animated ? { duration: 6, repeat: Infinity, ease: 'linear' } : undefined}
      style={{ transformOrigin: '50% 50%' }}
    >
      {petals.map((p, i) => (
        <motion.path
          key={i}
          d={p.d}
          fill={color}
          initial={{ opacity: p.baseOpacity }}
          animate={
            animated
              ? { opacity: [p.baseOpacity * 0.35, 1, p.baseOpacity * 0.35] }
              : { opacity: p.baseOpacity }
          }
          transition={
            animated
              ? { duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }
              : undefined
          }
        />
      ))}
    </motion.svg>
  );
}