/* Ejercicios tomados de publicaciones de Instagram (@hockeyejercicios). El video se ve en la publicación original. */
(function () {
  var AUTOR = '@hockeyejercicios (Hockey Ejercicios), Instagram';
  function mk(o) {
    return Object.assign({
      type: 'tactico', subtype: '', level: 'Intermedio', method: '', secondary: '', organization: '', players: '', duration: null,
      technical: '', tactical: '', variants: '', errors: '', cues: '', categoryIds: [], fav: false, origin: 'propio', refs: [], image: '', video: ''
    }, o, { tags: ['instagram', 'hockeyejercicios'].concat(o.tags || []) });
  }
  window.EJERCICIOS_INSTAGRAM = [
    mk({
      sourceId: 'ig-Dg7rBfqBHky', image: 'img/videos/ig-Dg7rBfqBHky.jpg', video: 'videos/ig-Dg7rBfqBHky.mp4', name: 'Desmarque atrás en el área y tiro', type: 'tecnico', subtype: 'Finalización', level: 'Intermedio',
      objective: 'Finalizar tras atacar la profundidad y volver atrás para recibir libre.',
      description: 'Dos pasadores con bolas en el carril central, un jugador en cada banda y dos finalizadores en la línea de 23.',
      steps: ['El pasador juega a su banda.', 'El de banda conduce hasta la línea de 23 y pasa al área.', 'El finalizador entra en profundidad hacia el lado de la bola y, en el momento del pase, vuelve atrás para recibir libre.', 'Recibe y tira.'],
      materials: ['Bolas', 'Conos', 'Marcas'], players: '2 pasadores, 2 de banda, 2 finalizadores',
      technical: 'Por la derecha: recepción de derecho y tiro de revés. Por la izquierda: recepción de revés y tiro de derecho.',
      variants: 'Rotación: pasador a banda, banda a finalizador y finalizador a pasador.',
      cues: 'Atacar la profundidad para arrastrar al defensor. Frenar y volver atrás en el momento del pase. Tirar rápido tras la recepción.',
      tags: ['definición', 'desmarque'], source: AUTOR + ' · publicado el 12/12/2026 · https://www.instagram.com/reels/Dg7rBfqBHky/'
    }),
    mk({
      sourceId: 'ig-DhF-K-ZBjK1', image: 'img/videos/ig-DhF-K-ZBjK1.jpg', video: 'videos/ig-DhF-K-ZBjK1.mp4', name: 'Ruta de bola dentro-fuera con incorporación del lateral', type: 'tactico', subtype: 'Ataque', level: 'Intermedio',
      objective: 'Circular la bola en campo completo con apoyo del medio, incorporación del lateral y finalización.',
      description: 'Ruta de bola con finalización en campo completo. Salida en el centro, laterales en banda, dos medios, extremos en la línea de fondo y un delantero en el borde del área.',
      steps: ['La bola sale del centro al lateral.', 'El lateral juega dentro, donde el medio viene a apoyar.', 'El lateral se incorpora por fuera y recibe la devolución por delante.', 'Pase largo al extremo, que sale desde la línea de fondo a banda.', 'El extremo conecta con el delantero en el área, que finaliza.', 'Se repite por el otro lado.'],
      materials: ['Bolas', 'Conos'], space: 'Campo completo',
      variants: 'Rotación: salida, banda, línea de fondo, delantero, medio y vuelta a la salida.',
      cues: 'Apoyar a un toque en el medio. Incorporarse por banda en el momento del pase interior. Pasar al área al derecho del delantero.',
      tags: ['ruta de bola', 'laterales'], source: AUTOR + ' · publicado el 12/12/2026 · https://www.instagram.com/reels/DhF-K-ZBjK1/'
    }),
    mk({
      sourceId: 'ig-Dgz8r58BYHc', image: 'img/videos/ig-Dgz8r58BYHc.jpg', video: 'videos/ig-Dgz8r58BYHc.mp4', name: 'Regate 3D bordeando el área y tiro', type: 'tecnico', subtype: 'Habilidades', level: 'Avanzado',
      objective: 'Dar continuidad al regate elevado y finalizar.',
      description: 'Habilidad elevada con finalización. Dos grupos en los laterales, en la línea de 23, y obstáculos en el carril central.',
      steps: ['El jugador recibe en la frontal del área, parado o en movimiento.', 'Regate elevado: pasa la bola por encima de los obstáculos, como si fueran sticks defensivos.', 'Tras el último, avanza con la bola botando hasta la zona de golpeo.', 'Finaliza con revés desde la derecha o con golpeo elevado desde la izquierda.', 'Se alternan los lados.'],
      materials: ['Bolas', 'Conos'],
      variants: 'Competición entre los dos equipos; los goles de revés valen doble.',
      cues: 'Dar continuidad al regate 3D. Levantar la bola en dinámico. Mover los pies para ejecutar el tiro.',
      notes: 'Nivel indicado en la publicación: competición y rendimiento.',
      tags: ['3D', 'regate', 'definición'], source: AUTOR + ' · publicado el 29/11/2026 · https://www.instagram.com/reels/Dgz8r58BYHc/'
    }),
    mk({
      sourceId: 'ig-DguzEV-he6b', image: 'img/videos/ig-DguzEV-he6b.jpg', video: 'videos/ig-DguzEV-he6b.mp4', name: 'Recepción ofensiva y pase atrás desde la línea de fondo', type: 'tactico', subtype: 'Transición y definición', level: 'Avanzado',
      objective: 'Definir en dos acciones seguidas: recepción ofensiva y remate de un pase atrás desde el fondo.',
      description: 'Transición y definición con dos bolas seguidas. Un jugador con bolas en la línea de 23, otro en la línea discontinua y otro en el área.',
      steps: ['El jugador del área se desmarca a contrabola, recibe ofensivo y finaliza.', 'Segunda bola: pase desde la línea de 23 al jugador de la línea de fondo.', 'Este recibe, conduce y da el pase atrás desde el fondo.', 'El que tiró primero remata esa segunda bola.'],
      materials: ['Bolas', 'Conos'],
      variants: 'Añadir un defensor para jugar 1vs1 y 2vs1.',
      cues: 'Timing del desmarque. Recibir perfilado fuera del área y finalizar nada más entrar. Pase al derecho desde la línea de fondo.',
      notes: 'Nivel indicado en la publicación: competición y rendimiento.',
      tags: ['definición', 'pase atrás'], source: AUTOR + ' · publicado el 29/11/2026 · https://www.instagram.com/reels/DguzEV-he6b/'
    }),
    mk({
      sourceId: 'ig-DgnEpYoh_Ck', image: 'img/videos/ig-DgnEpYoh_Ck.jpg', video: 'videos/ig-DgnEpYoh_Ck.mp4', name: 'Recepciones ofensivas y a contrabola en el área', type: 'tecnico', subtype: 'Definición', level: 'Avanzado',
      objective: 'Definir a dos toques: control orientado y tiro, con recepciones hacia adelante y a contrabola.',
      description: 'Dos filas fuera del área, una a cada lado, y dos porterías de conos en diagonal junto a la portería real.',
      steps: ['Primera bola: el jugador central recibe un pase desde la banda y orienta el control hacia delante.', 'Define de derecho o de revés en una de las porterías de conos, según su perfil.', 'Segunda bola: recibe un pase más retrasado, a contrabola.', 'Controla hacia atrás o al lado opuesto del cuerpo y define al primer o al segundo palo.', 'Se rota tras cada doble acción.'],
      materials: ['Bolas', 'Conos'],
      variants: 'Un defensor pasivo dentro del área para obligar a perfilarse antes.',
      cues: 'Perfilarse hacia el tiro. Buscar el control orientado. Timing de pase y pase fuerte.',
      notes: 'Nivel indicado en la publicación: competición y rendimiento.',
      tags: ['definición', 'recepción'], source: AUTOR + ' · publicado el 29/11/2026 · https://www.instagram.com/reels/DgnEpYoh_Ck/'
    }),
    mk({
      sourceId: 'ig-Dgh7FzmhKZW', image: 'img/videos/ig-Dgh7FzmhKZW.jpg', video: 'videos/ig-Dgh7FzmhKZW.mp4', name: 'Pase y voy con protección, descarga y tiro', type: 'tactico', subtype: 'Combinaciones', level: 'Intermedio',
      objective: 'Combinar dos jugadores para liberar el carril por el que llega el receptor y finalizar.',
      description: 'Dos filas a 10 metros de la línea de 23 y una pared de conos.',
      steps: ['Pase a la fila contraria y desmarque en diagonal.', 'El que recibe apoya en el que se desmarca: pase y voy.', 'Avanza hasta la pared de conos, protege la bola y gira.', 'Descarga sobre el compañero, que llega de cara.', 'Conducción al área y finalización.'],
      materials: ['Bolas', 'Conos'],
      variants: 'Añadir un defensor pasivo para leer espacios y tiempos de pase.',
      cues: 'Timing del desmarque. Proteger antes de descargar, con pase fuerte. Fijar y pasar.',
      notes: 'Nivel indicado en la publicación: formación y competición.',
      tags: ['pase y voy', 'protección'], source: AUTOR + ' · publicado el 29/11/2026 · https://www.instagram.com/reels/Dgh7FzmhKZW/'
    })
  ];
})();
