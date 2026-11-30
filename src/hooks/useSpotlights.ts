import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export type Spotlight = {
  id: string
  title: string
  description: string
  imageUrl: string
  linkUrl: string | null
}

export function useSpotlights(initial?: Spotlight[]) {
  const [items, setItems] = useState<Spotlight[]>(initial ?? [])

  useEffect(() => {
    let alive = true
    api<{ spotlights: Spotlight[] }>('/spotlights/public')
      .then((d) => d.spotlights.filter((s) => s.imageUrl))
      .catch(() => [] as Spotlight[])
      .then((list) => {
        if (alive && list.length) setItems(list)
      })
    return () => { alive = false }
  }, [])

  return items
}
