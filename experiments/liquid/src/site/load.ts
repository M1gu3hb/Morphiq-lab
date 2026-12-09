// Cargas que React puede leer con `use()` sin parpadeo: una promesa por clave, marcada como cumplida en
// cuanto llega. Si ya estaba cargada (precargada al pasar sobre un enlace o antes de cambiar de página),
// `use()` la lee al momento y no suspende.

type Tracked<T> = Promise<T> & { status?: 'pending' | 'fulfilled' | 'rejected'; value?: T; reason?: unknown }

const cache = new Map<string, Tracked<unknown>>()

export function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Tracked<T> | undefined
  if (!p) {
    p = load() as Tracked<T>
    p.status = 'pending'
    p.then(
      (v) => {
        p!.status = 'fulfilled'
        p!.value = v
      },
      (e) => {
        p!.status = 'rejected'
        p!.reason = e
        cache.delete(key) // la próxima vez se intenta de nuevo (una red que falló un momento)
      },
    )
    cache.set(key, p)
  }
  return p
}

/** El valor si ya llegó (sin suspender), o undefined. */
export function ready<T>(key: string): T | undefined {
  const p = cache.get(key) as Tracked<T> | undefined
  return p?.status === 'fulfilled' ? p.value : undefined
}
