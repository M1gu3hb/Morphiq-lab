// Las personas de ejemplo del turno y su rol. El PIN es de prueba y es interfaz, no seguridad: el candado de
// verdad del laboratorio es `middleware.js`. Cada PIN es de una sola persona: con cuatro toques se sabe quién entra.

export type Rol = 'duena' | 'caja' | 'mesero' | 'cocina'

/** Lo que cada rol encuentra al entrar: el nombre del rol para la navegación y la frase con que se le recibe. */
export const ROLES: Record<Rol, { nombre: string; frase: string }> = {
  duena: { nombre: 'Administración', frase: 'Así va el día' },
  caja: { nombre: 'Caja', frase: 'La caja es tuya' },
  mesero: { nombre: 'Servicio', frase: 'Tu salón te espera' },
  cocina: { nombre: 'Cocina', frase: 'Esto hay en curso' },
}

export type Persona = {
  id: string
  nombre: string
  corto: string
  iniciales: string
  rol: Rol
  /** Cómo se le dice a su puesto, con su género: «Mesera», «Cocinero». */
  puesto: string
  pin: string
  /** Su lugar en `MESEROS` (data/restaurante.ts), si atiende mesas: así «quién atiende» sale de quien entró. */
  mesero?: number
}

export const PERSONAS: readonly Persona[] = [
  { id: 'maydana', nombre: 'Maydana Herrera', corto: 'Maydana', iniciales: 'MH', rol: 'duena', puesto: 'Dueña', pin: '1111' },
  { id: 'miguel', nombre: 'Miguel Solís', corto: 'Miguel', iniciales: 'MS', rol: 'caja', puesto: 'Cajero', pin: '2222', mesero: 2 },
  { id: 'itzel', nombre: 'Itzel Ramírez', corto: 'Itzel', iniciales: 'IR', rol: 'mesero', puesto: 'Mesera', pin: '3333', mesero: 0 },
  { id: 'tomas', nombre: 'Tomás Aguilar', corto: 'Tomás', iniciales: 'TA', rol: 'cocina', puesto: 'Cocinero', pin: '4444' },
]

export const LARGO_PIN = 4

export const personaDe = (id: string | null | undefined) => PERSONAS.find((p) => p.id === id) ?? null
export const personaDelPin = (pin: string) => PERSONAS.find((p) => p.pin === pin) ?? null
/** Quien puede autorizar un descuento grande o una cancelación: la dueña (su PIN es el de gerencia). */
export const autoriza = (pin: string) => PERSONAS.some((p) => p.rol === 'duena' && p.pin === pin)
