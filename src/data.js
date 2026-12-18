import { Lightbulb, Handshake, MountainSnow, Flame, Laugh, Moon, Heart } from 'lucide-react'

export const EVENT = {
  title: 'Premios del Equipo',
  year: '2026',
}

// 👉 Aquí van los nombres reales, agrupados por equipo.
export const TEAMS = [
  { name: 'Gerencia', members: ['Andrés'] },
  { name: 'Planning', members: ['Juli', 'Renato', 'Omar', 'Alvites', 'Paola', 'Diego P'] },
  { name: 'Inteligencia', members: ['Mar', 'Vanessa', 'Sebas F', 'Francis', 'Eduardo', 'Davis', 'Jazmín', 'Vale', 'Cris', 'Aarón', 'Claudia'] },
  { name: 'Data', members: ['Diego', 'Luis', 'Sebas E', 'Piero', 'Anthony', 'Katts'] },
  { name: 'Desarrollo Comercial', short: 'Desarrollo', members: ['Elva', 'Gustavo', 'Bryan', 'Carlos', 'Mariana'] },
]

export const NAMES = TEAMS.flatMap((t) => t.members)

// Segunda ronda: pon en "nominees" los 3 finalistas de cada categoría,
// por ejemplo nominees: ['Ana', 'Luis', 'Carla']. Con null se vota entre todos.
export const CATEGORIES = [
  { id: 'innovacion', name: 'Innovación', desc: 'Hizo la macro, el query o la idea que nos cambió la vida.', icon: Lightbulb, nominees: null },
  { id: 'colaboracion', name: 'Colaboración', desc: 'Siempre te desatora cuando estás trabado y nunca te deja solo.', icon: Handshake, nominees: null },
  { id: 'superacion', name: 'Superación', desc: 'Aprendió algo nuevo, asumió un nuevo rol o se animó a algo que antes no hacía.', icon: MountainSnow, nominees: null },
  { id: 'pasion', name: 'Pasión por el servicio', desc: 'Saca el requerimiento imposible a última hora.', icon: Flame, nominees: null },
  { id: 'humor', name: 'Sentido del Humor', desc: 'Nos saca una risa hasta en pleno cierre de mes.', icon: Laugh, nominees: null },
  { id: 'lechucero', name: 'Lechucero', desc: 'El último en irse de la integración y el que siempre arma el after.', icon: Moon, nominees: null },
  { id: 'romantico', name: 'Romántico del Año', desc: 'Nunca olvida un cumpleaños, siempre trae un detallito y tiene la frase más cursi del chat.', icon: Heart, nominees: null },
]
