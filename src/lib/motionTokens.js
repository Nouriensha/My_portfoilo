export const MOTION_EASE = {
  apple: [0.22, 1, 0.36, 1],
  enter: [0.16, 1, 0.3, 1],
  exit: [0.4, 0, 1, 1],
}

export const MOTION_SPRING = {
  pill: { type: 'spring', stiffness: 360, damping: 32, mass: 0.85 },
  panel: { type: 'spring', stiffness: 290, damping: 30, mass: 0.95 },
  press: { type: 'spring', stiffness: 420, damping: 28, mass: 0.7 },
}

export const GSAP_REVEAL = {
  duration: 0.54,
  y: 20,
  stagger: 0.07,
  ease: 'power2.out',
}
