export const sceneTransition = { duration: 0.72, ease: [0.65, 0, 0.35, 1] } as const

export const menuClip = {
  visible: 'polygon(0% 0%, 100% 0%, 100% 100%, -45% 100%)',
  hidden: 'polygon(175% 0%, 100% 0%, 100% 100%, 130% 100%)',
}

export const gameClip = {
  visible: 'polygon(0% 0%, 145% 0%, 100% 100%, 0% 100%)',
  hidden: 'polygon(0% 0%, -30% 0%, -75% 100%, 0% 100%)',
}
