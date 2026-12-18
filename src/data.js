import { Lightbulb, Handshake, Shield, Flame, Laugh, Moon, PartyPopper } from 'lucide-react'

export const EVENT = {
  title: 'PEIN Awards',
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
  { id: 'innovacion', name: 'Innovación', desc: 'Trae ideas nuevas y encuentra mejores formas de hacer las cosas.', icon: Lightbulb, nominees: null },
  { id: 'colaboracion', name: 'Colaboración', desc: 'Siempre da una mano y hace que el equipo funcione mejor.', icon: Handshake, nominees: null },
  { id: 'coraje', name: 'Coraje', desc: 'Se atreve con lo difícil y enfrenta los retos sin miedo.', icon: Shield, nominees: null },
  { id: 'pasion', name: 'Pasión por el servicio', desc: 'Pone el corazón en lo que hace y siempre da la milla extra.', icon: Flame, nominees: null },
  { id: 'humor', name: 'Sentido del Humor', desc: 'Nos saca una sonrisa hasta en los días más pesados.', icon: Laugh, nominees: null },
  { id: 'lechucero', name: 'Lechucero', desc: 'Es el alma de la fiesta y nunca se pierde una salida.', icon: Moon, nominees: null },
  { id: 'integraciones', name: 'Mr/Ms Integraciones', desc: 'Vivió cada integración al máximo y lo dio todo en cada reunión.', icon: PartyPopper, nominees: null },
]
