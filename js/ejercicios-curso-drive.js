/* Ejercicios del curso "Técnico Nacional de Hockey Nivel 2" (CAH) tomados de los PDF de la carpeta de Drive. */
(function () {
  function mk(o, src) {
    return Object.assign({
      type: 'tactico', subtype: '', level: 'Intermedio', method: '', secondary: '', organization: '', players: '', duration: null,
      technical: '', tactical: '', variants: '', errors: '', cues: '', categoryIds: [], fav: false, origin: 'curso', refs: [], video: '', materials: ['Bochas', 'Conos'], steps: []
    }, o, { tags: ['curso', 'cah'].concat(o.tags || []), source: 'Curso CAH Técnico Nacional de Hockey N2 · ' + src });
  }
  var D14 = '2.2 Didáctica 1 – Entrenamientos en el Hockey sobre Césped', D05 = '1.3 Conceptos y Situaciones de Juego 4', D25 = '3.4 Conceptos y Situaciones de Juego 5';
  var RUTA_OBS = 'Hacer participar muchas veces a todas/os para repetir gestos técnicos, zonas de pase y recepción. Se pueden sumar conos que delimiten zonas de recepción, oposición en inferioridad numérica (sin deformar la técnica) y carreras previas o posteriores a pases y recepciones, coordinadas con el preparador físico. Usar cancha completa o media cancha.';
  var RUTA_OPC = ['Opción A: 1 bocha hacia el lateral derecho y 1 bocha hacia el lateral izquierdo (1 bocha por lado).', 'Opción B: 3 o 4 bochas hacia el lateral derecho y luego 3 o 4 hacia el lateral izquierdo; se pueden modificar o no los gestos técnicos y las zonas de recepción en cada bocha.'];
  function ruta(id, name, dist, obj, start, uso, medidas, img) {
    return mk({
      sourceId: id, name: name, type: 'tecnico', subtype: 'Ruta de pelota', method: 'Circuito técnico / ruta de pelota', image: img,
      objective: obj, description: 'El circuito de pases se inicia ' + start + '. Se realiza la ruta de pelota por ambos laterales. ' + uso,
      steps: ['Definir qué tipo de pase se usa en cada punto del circuito.', 'Definir qué tipo de recepción y en qué zona se hace en cada punto.', 'Definir qué habilidad (si hay) se usa en cada punto.'].concat(RUTA_OPC),
      organization: 'Cancha completa o media cancha. Las jugadoras/es se ubican en los puntos del circuito y rotan de posición. Distancias: ' + medidas,
      players: 'Grupo completo, un lateral por vez', technical: 'Gestos técnicos de pase, recepción y habilidad definidos para cada punto del circuito.',
      tactical: uso, variants: 'Opciones A y B. ' + RUTA_OBS, cues: 'Repetir muchas veces cada gesto. Mirar antes de recibir. Progresar cambiando gestos y zonas de recepción.',
      errors: 'Deformar la técnica al sumar oposición o dificultad. Hacer pocas repeticiones por jugadora/or.',
      notes: 'Planificar siempre el circuito con el preparador físico para evitar lesiones o fatiga.', tags: ['ruta de pelota', 'circuito', dist]
    }, D14);
  }
  window.EJERCICIOS_CURSO_DRIVE = [
    ruta('ruta-75', 'Ruta de pelota de 75 yardas', '75 yardas', 'Entrenar gestos técnicos de pase y recepción en un circuito largo, con zonas de recepción amplias.', 'cerca de la salida de 25 yardas y finaliza en el área opuesta', 'Se usa para entrenar salidas de fondo y zonas de recepción ante bloqueo rival en zona alta.', 'pases más largos, zonas de recepción más amplias (más tiempo y espacio para jugar y resolver).', 'img/curso/ruta-75.jpg'),
    ruta('ruta-50', 'Ruta de pelota de 50 yardas', '50 yardas', 'Entrenar posesión desde 50 yardas y zonas de recepción con distancias intermedias.', 'cerca de la mitad de la cancha y finaliza en el área opuesta', 'Se usa para entrenar posesión desde 50 yardas y zonas de recepción ante bloqueo rival en zona media o repliegue.', 'intermedias, zonas de recepción menos amplias (menos tiempo y espacio para resolver).', 'img/curso/ruta-50.jpg'),
    ruta('ruta-25', 'Ruta de pelota de 25 yardas', '25 yardas', 'Entrenar pases y recepciones en distancias cortas dentro de los últimos 25 yardas, para finalizar en el área.', 'cerca de la línea de 25 yardas del equipo rival y finaliza en el área', 'Se usa para entrenar tiros libres, córners largos a favor y zonas de recepción ante un rival que defiende su área.', 'pases cortos, zonas de recepción reducidas (poco tiempo y espacio para jugar y resolver).', 'img/curso/ruta-25.jpg'),
    ruta('ruta-conos', 'Ruta de pelota con conos grandes', 'conos grandes', 'Entrenar rutas de pelota en salidas contra un equipo rival en zona pura, con zonas de referencia marcadas por conos grandes.', 'en salida, con conos grandes que marcan a dónde pasar y a dónde moverse', 'Se usa para entrenar rutas de pelota en salidas contra un equipo rival en zona pura. Se puede sumar una habilidad específica después de la recepción y observar los espacios que deja el rival para armar combinaciones.', 'pases cortos, zonas de recepción reducidas (poco tiempo y espacio para jugar y resolver).', 'img/curso/ruta-conos.jpg'),
    mk({ sourceId: 'c4-3v3-cajon-medio', name: '3vs3 en cajón lateral de medio campo', type: 'tactico', subtype: 'Situación de juego 3vs3', method: 'Juego', image: 'img/curso/c4-3v3-cajon-medio.jpg',
      objective: 'Salir de la zona con posesión o recuperar y sostener la bocha dentro del cajón lateral (3vs3 en medio campo).',
      description: '3vs3 en el cajón lateral de medio campo, un grupo por vez. Ataca un equipo y defiende el otro; después se cambian los roles.',
      steps: ['El equipo que ataca intenta salir de la zona por 25 yardas o por el ancho de la zona para hacer gol en el arco con arquera/o.', 'El equipo que defiende busca recuperar la bocha dentro del cajón lateral de medio campo y completar 4 pases dentro del mismo para sumar 1 punto.', 'Se juega por tiempo establecido; al terminar, las jugadoras/es cambian de roles.'],
      organization: 'Cajón lateral de medio campo, un grupo por vez.', players: '3vs3 + arquera/o',
      tactical: 'Sin posesión: evitar que la bocha salga hacia el fondo, presión sobre la bocha, interceptar pases. Con posesión: encontrar pases para romper la línea y ganar la espalda.', variants: 'Alternar roles por tiempo.', tags: ['3vs3', 'situación de juego'] }, D05),
    mk({ sourceId: 'c4-3v3-area', name: '3vs3 en el área (juego de áreas)', type: 'tactico', subtype: 'Situación de juego 3vs3', method: 'Juego', image: 'img/curso/c4-3v3-area.jpg',
      objective: 'Atacar y defender el área en 3vs3, finalizando al arco y evitando remates y desvíos.',
      description: 'Ambos equipos intentan atacar y defender sus áreas. Se premian las buenas defensas y los buenos ataques individuales y colectivos.',
      steps: ['Cada córner corto obtenido suma 1 punto, el penal 2 puntos y el gol 3 puntos.', 'Se juega por tiempo establecido; gana el equipo que más puntos suma.'],
      organization: 'Dentro del área, dos equipos de 3.', players: '3vs3 + arqueras/os',
      tactical: 'Sin posesión: evitar el remate y los desvíos, reaccionar rápido en los rebotes, presión sobre la bocha y las/os atacantes, anticipos defensivos. Con posesión: rematar al arco, posiciones para desviar o agrandar el arco, velocidad en decisiones y rebotes.', tags: ['3vs3', 'área', 'definición'] }, D05),
    mk({ sourceId: 'c4-3v3-cajon-25', name: '3vs3 en cajón lateral dentro de 25 yardas (3 bochas)', type: 'tactico', subtype: 'Situación de juego 3vs3', method: 'Juego', image: 'img/curso/c4-3v3-cajon-25.jpg',
      objective: 'Resolver situaciones de 1vs1, 2vs2 y 3vs3 en el cajón lateral dentro de 25 yardas para hacer gol.',
      description: 'El equipo que ataca juega 3 bochas consecutivas intentando resolver en el cajón lateral dentro de 25 yardas. Juegan 3 bochas por un lateral y luego esas 6 jugadoras/es descansan y juegan otras 6 por el lateral opuesto.',
      steps: ['Bocha 1: pase al cajón a una delantera/o que sale marcada/o desde dentro del área y juega un 1vs1. Luego se queda y juega la segunda y la tercera bocha.', 'Bocha 2: pase hacia afuera y 2vs2 en el cajón lateral. Se queda a jugar la tercera bocha.', 'Bocha 3: conducción hacia afuera y 3vs3 en el cajón lateral. Si la defensa recupera, juega una contra hacia el arco opuesto. Si hay gol, el técnico pone una cuarta bocha y se juega una contra hacia el arco opuesto.', 'Se juega por tiempo establecido; al terminar, cambian los roles.'],
      organization: 'Un grupo de cada lado por vez.', players: '3vs3 + arquera/o', tags: ['3vs3', '1vs1', '2vs2', 'contra'] }, D05),
    mk({ sourceId: 'c4-goles-pases-amagados', name: 'Goles con pases amagados (3 vs 3 con pase amagado)', type: 'tactico', subtype: 'Situación de juego', method: 'Juego', image: 'img/curso/c4-goles-pases-amagados.jpg',
      objective: 'Entrenar presión, bloqueos e intercepciones en defensa y velocidad, amagues y precisión de pases en ataque.',
      description: 'Se hacen goles en los 3 arcos que están del otro lado de la línea punteada. Cada equipo tiene 2 jugadoras/es en zona defensiva y 1 en zona de ataque. Las defensoras/es pasan a lo ancho para encontrar pases verticales, o le pasan a la jugadora/or de la zona de ataque, que recibe y define.',
      steps: ['2 defensoras/es por equipo en zona defensiva y 1 atacante en zona de ataque.', 'Pasar a lo ancho para encontrar el pase vertical, o a la atacante.', 'Definir en alguno de los 3 arcos del otro lado de la línea punteada.'],
      organization: 'Campo dividido por una línea punteada, con 3 arcos al fondo.', players: '3 por equipo',
      tactical: 'En defensa: presión sobre la bocha, bloqueos e intercepciones (posición agazapada); decidir cuál bloquea pases y cuál marca a la atacante. En ataque: velocidad, amagues y precisión de pases; decidir pasar vertical o a lo ancho.',
      variants: 'Jugar por cantidad de goles. Rotar roles y funciones por tiempo. Rotar la delantera/o con alguna de las defensoras/es. Agregar más arcos al fondo.', tags: ['3vs3', 'pase amagado'] }, D05),
    mk({ sourceId: 'c4-3v3v3-cambio-roles', name: '3vs3vs3 de áreas con cambio de roles', type: 'tactico', subtype: 'Situación de juego 3vs3', method: 'Juego', image: 'img/curso/c4-3v3v3-cambio-roles.jpg',
      objective: 'Atacar y defender el área con un tercer equipo que espera y entra al cambiar los roles, manteniendo la atención del juego.',
      description: 'Un equipo ataca el área y otro la defiende. Un tercer equipo espera afuera e ingresa cuando hay cambio de roles.',
      steps: ['Si Celeste mete gol sigue atacando y sumando puntos.', 'Si Amarillo, desde afuera del área, le pasa la bocha al equipo Rojo, sale de la cancha a descansar, Rojo entra a atacar (con un pase ancho previo a ingresar) y Celeste pasa a defender.', 'Generar un córner corto suma 1 punto, el penal suma 1 punto y 1 más por meterlo, y el gol suma 3 puntos.', 'Se juega por tiempo establecido; gana el equipo que más puntos suma.'],
      organization: 'Área con 3 equipos de 3.', players: '3vs3vs3', notes: 'El sistema de juego no debe generar confusión: se busca un juego dinámico en el que cada jugadora/or sepa en qué fase está.', tags: ['3vs3vs3', 'cambio de roles'] }, D05),
    mk({ sourceId: 'c4-3v3v3v3-cambio-roles', name: '3vs3vs3vs3 con cambio de roles (juego de áreas)', type: 'tactico', subtype: 'Situación de juego 3vs3', method: 'Juego', image: 'img/curso/c4-3v3v3v3-cambio-roles.jpg',
      objective: 'Atacar y defender el área con cambio dinámico de roles entre cuatro equipos.',
      description: 'Un equipo ataca el área y otro la defiende. Dos equipos esperan afuera e ingresan cuando hay cambio de roles.',
      steps: ['Cada vez que hay gol, el equipo que recibe el gol le pasa una bocha a su compañera/o que está afuera del lateral izquierdo, que ingresa a atacar junto con las dos compañeras que también están afuera.', 'El equipo que metió el gol sigue jugando y defiende el contraataque del equipo que ingresa.', 'El equipo que ingresa tiene que hacer un pase previo para poder meter gol.', 'Córner corto suma 1 punto, penal 1 punto y 1 más por meterlo, gol 3 puntos. Se juega por tiempo; gana quien más puntos suma.'],
      organization: 'Área con 4 equipos de 3.', players: '3vs3vs3vs3', tags: ['3vs3vs3vs3', 'cambio de roles'] }, D05),
    mk({ sourceId: 'c4-salida-vs-bloqueo', name: 'Salida vs bloqueo 3vs3 con pase largo', type: 'tactico', subtype: 'Salida', method: 'Juego', image: 'img/curso/c4-salida-vs-bloqueo.jpg',
      objective: 'Entrenar la salida hacia mitad de cancha frente a un bloqueo, con pases largos y amagados.',
      description: '3 jugadoras/es realizan una salida hacia mitad de cancha. Pueden hacer gol con un pase largo (gestos técnicos de manos juntas) desde atrás de la línea punteada en alguno de los 3 arcos que tienen jugadoras/es esperando. Una vez pasada la línea punteada, solo pueden hacer gol con posesión o pases cortos. Cuando hay gol de las defensoras/es, las 3 jugadoras/es que esperan juegan una contra hacia el arco con arquera/o, con un pase previo a lo ancho.',
      steps: ['3 jugadoras/es hacen la salida hacia mitad de cancha.', 'Pase largo desde atrás de la línea punteada para hacer gol en alguno de los 3 arcos.', 'Pasada la línea, solo se hace gol con posesión o pases cortos.', 'Si las defensoras/es hacen gol, las 3 que esperan juegan una contra hacia el arco con arquera/o.'],
      organization: 'Media cancha con línea punteada y 3 arcos con jugadoras/es esperando.', players: '3 atacantes vs 3 en bloqueo',
      tactical: 'En salida: mirar antes de recibir, velocidad de resolución, pases y habilidades amagadas, elegir bien el gesto técnico, pasar y buscar nueva posición siendo opción. En bloqueo: primero bloquear los pases largos.',
      variants: 'Jugar sin pases largos. Rotar roles y funciones por tiempo. Modificar la forma de sumar puntos o cambiar roles.', tags: ['salida', 'bloqueo', '3vs3'] }, D05),
    mk({ sourceId: 'c5-tercer-hombre-3-pases', name: 'Tercer hombre: combinación simple con acción de 3 pases', type: 'tactico', subtype: 'Tercer hombre', method: 'Situación de juego', image: 'img/curso/c5-tercer-hombre-3-pases.jpg',
      objective: 'Conectar con la jugadora/or libre en buena posición (el tercer hombre) usando una segunda jugadora/or para asociarse.',
      description: 'Tres atacantes (J1, J2, J3). J1 pasa a J2, J2 devuelve a J1 y J1 encuentra a J3, que entra al espacio libre. El tercer hombre debe aparecer para recibir al espacio libre, y es la jugadora/or que no participó en los primeros pases.',
      steps: ['J1 pasa a J2.', 'J2 devuelve a J1 (pared).', 'J1 conecta con J3, que ingresa libre al espacio.'],
      organization: 'Tercio de ataque, 3 atacantes (con oposición según el nivel).', players: '3 atacantes',
      tactical: 'Reconocer el espacio libre y al tercer hombre; ocupar el espacio para recibir a último momento; amagues, habilidades y pases amagados; cómo y cuándo romper la línea defensiva.',
      errors: 'Apurarse a pasar y querer conectar prematuramente con el tercer hombre. Movimiento anticipado del tercer hombre que tapa el pase. Ocupar antes el espacio libre. Error técnico en los pases previos.',
      variants: 'Tercer hombre exterior o interior. Entrenar pase y recepción en movimiento y con distintas medidas. Pases amagados.', tags: ['tercer hombre', 'combinación'] }, D25),
    mk({ sourceId: 'c5-tercer-hombre-contexto', name: 'Tercer hombre en ataque en contexto (exterior e interior)', type: 'tactico', subtype: 'Tercer hombre', method: 'Situación de juego', image: 'img/curso/c5-tercer-hombre-contexto.jpg',
      objective: 'Encontrar el pase con el tercer hombre, por afuera o por adentro, tras distintas combinaciones previas.',
      description: 'Tres atacantes realizan movimientos para entrenar las combinaciones y encontrar al tercer hombre. En el ejercicio 1 se busca el pase al tercer hombre por afuera, con la estirada de una jugadora/or paralela a la línea. En el ejercicio 2 el tercer hombre se incorpora por una zona interior tras un movimiento en medialuna. En el ejercicio 4 el que ingresa libre al espacio participa en el inicio de la acción (4 jugadoras/es, más conexiones).',
      steps: ['3er hombre exterior: estirada paralela a la línea y pase al tercer hombre por afuera.', '3er hombre interior: movimiento en medialuna e ingreso por zona interior.', 'Variante con 4 jugadoras/es, donde quien entra libre participa en el inicio de la acción.'],
      organization: 'Dos zonas de trabajo (exterior e interior) con arcos.', players: '3 o 4 atacantes',
      tactical: 'El objetivo es que reciba al espacio libre la jugadora/or que no participó en los primeros pases.',
      variants: 'Tercer hombre interior. Jugar en campos separados con un comodín: el equipo que encuentra la combinación con el comodín suma un punto extra.',
      errors: 'Elegir mal el momento de pasar. Ocupar antes el espacio. No entender dónde está el espacio libre. Apresurarse a decidir.', tags: ['tercer hombre'] }, D25),
    mk({ sourceId: 'c5-tercer-hombre-5-pases', name: 'Tercer hombre: combinación avanzada con acción de 5 pases', type: 'tactico', subtype: 'Tercer hombre', method: 'Situación de juego', image: 'img/curso/c5-tercer-hombre-5-pases.jpg',
      objective: 'Encadenar una combinación de 5 pases entre 4 jugadoras/es para que reciba libre el tercer hombre y acelere al final.',
      description: 'Combinación avanzada con 4 jugadoras/es (J1 a J4) y 5 pases, rompiendo líneas defensivas hasta que el tercer hombre recibe libre y acelera hacia adelante.',
      steps: ['Seguir la secuencia numerada del diagrama con J1, J2, J3 y J4 (esquema de pases J1-J2, J2-J3-J2, J2-J4-J1).', 'Rompiendo líneas defensivas, el pase final encuentra a la jugadora/or libre (el tercer hombre).', 'El receptor acelera hacia adelante tras recibir.'],
      organization: 'Tercio de ataque con arco y arquera/o.', players: '4 atacantes',
      tactical: 'Estructura de ataque a distintas alturas, triángulos ofensivos, toma de decisión del primer jugador, visualización previa, jugar entre líneas rivales, aceleración final.', tags: ['tercer hombre', 'combinación avanzada'] }, D25)
  ];
})();
