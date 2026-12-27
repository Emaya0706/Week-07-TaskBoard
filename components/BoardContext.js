import { createContext, useContext } from 'react'

export const BoardContext = createContext(null)

export function useBoard() {
  return useContext(BoardContext)
}
