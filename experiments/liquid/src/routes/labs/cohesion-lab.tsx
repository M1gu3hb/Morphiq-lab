import { Soon } from '../../site/soon'
import { labByKey } from './list'

// Marcador: el laboratorio se porta del repositorio original.
export default function Lab() {
  const lab = labByKey('cohesion-lab')!
  return <Soon eyebrow={`Laboratorio · ${lab.tag}`} title={lab.title} lead={lab.what} back="labs" />
}
