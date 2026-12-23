# Inglés paso a paso — leer y escribir

Aplicación web para hispanohablantes de nivel básico. Un plan de 14 días con
vocabulario, gramática, lectura y escritura. Interfaz en español, práctica en inglés.

**Semana 1 (días 1-7):** to be y there is/are · presente simple · pasado simple ·
will, going to, can, should, must · preguntas, in/on/at y comparativos · conectores · repaso.

**Semana 2 (días 8-14):** presente continuo · contables e incontables (a/an, some/any,
much/many) · pronombres y posesivos · present perfect · superlativos, adverbios y
too/enough · orden de las palabras y puntuación · repaso general.

## Qué incluye cada día

Cinco pasos: **vocabulario** (20 tarjetas), **gramática** (explicación, 3 ejemplos y
5 ejercicios corregidos al instante), **lectura** (texto original con glosario tocable
y 4 preguntas), **escritura** (tema, contador, autorrevisión y texto modelo) y
**examen** del día.

El examen son 12 preguntas de vocabulario y gramática que se generan a partir del
contenido de ese día: se aprueba con 9 aciertos, cada intento cambia las preguntas y
el orden de las opciones, se guarda la mejor nota y lo que falles pasa solo a tu
lista de repaso. Los cuatro primeros pasos marcan el día como completado; el examen
es aparte y añade la marca 🎓.

Al final del plan hay un **examen final**: 30 preguntas mezcladas de todos los días
(al menos dos de cada uno), con la misma regla del 70% para aprobar. Al entregarlo
muestra el desglose día por día y te dice cuáles conviene repasar. Se entra desde el
plan, desde el progreso o desde el inicio cuando terminas los 14 días.

En **Repaso** hay tres pestañas: *Tarjetas* (sesiones libres de 10, 20, 40 o todas las
palabras, de cualquier día o solo las pendientes, en inglés → español, al revés o
mezcladas), *Palabras* (las que marcaste «Repasar») y *Ejercicios* (los que fallaste,
en la lección o en un examen).

## Publicada en

**https://ingles-paso-a-paso.santicris232.workers.dev**

Está en Cloudflare Workers con un espacio KV (`INGLES_PAGINA`). El Worker
guarda el HTML en KV con una clave que es el commit del repositorio, y la
primera visita tras cada despliegue lo lee una sola vez de GitHub (el
repositorio es público). Después se sirve siempre desde Cloudflare.

Para publicar una versión nueva: haz push y vuelve a desplegar el Worker
cambiando la constante `SHA` por el commit nuevo. `/estado` dice qué versión
está publicada y si ya está guardada.

## Prueba de nivel y rutas

Al crear la cuenta se ofrece una prueba de 15 preguntas en tres bloques de cinco,
que se corta en cuanto el nivel queda claro: quien falla el primer bloque no ve
los otros diez. A quien ya está estudiando se le ofrece al terminar un paso,
nunca a mitad de un ejercicio, y se puede repetir desde Progreso.

Cada pregunta lleva su tema, así que el resultado dice qué domina y qué no,
marca los días que ya controla y recomienda por dónde empezar. Según el nivel
cambian las tarjetas por sesión (10, 20 o 25), el listón del examen (60, 70 u
85 %) y el mínimo al escribir.

Hay tres rutas, y el plan las muestra todas:

- **Ruta de cimientos**, 5 días para quien no sabe nada: el alfabeto y los
  sonidos que no existen en español, números y colores, el verbo to be, los días
  y las cuatro preguntas que siempre te harán, y las primeras frases completas.
  10 palabras por día, lecturas de 47 a 81 palabras y textos de 20 a 35.
- **Ruta base**, 14 días, de cero a escribir solo.
- **Ruta avanzada**, 7 días de nivel B1: present perfect frente a pasado simple,
  futuros y primer condicional, condicionales 2 y 3, voz pasiva, estilo
  indirecto, phrasal verbs y registro formal. 25 palabras por día, lecturas de
  250 a 290 palabras y cinco preguntas de comprensión.

Al terminar una ruta se ofrece la siguiente.

Para añadir días a una ruta, pon `ruta: "cimientos"` o `ruta: "avanzado"` en el
objeto del día; sin ese campo el día pertenece a la base. El número de `dia` debe
seguir la posición en el arreglo, así que los días nuevos se añaden al final
aunque su ruta vaya primero en el plan.

## Entrada con cuenta

La app está detrás de una portada: sin iniciar sesión no se ve el contenido. Quien
ya tiene la sesión guardada entra directo, sin esperar al servidor, y puede estudiar
aunque se quede sin conexión; solo se vuelve a pedir la contraseña si el servidor
rechaza la sesión.

## Aspecto

Sin emojis: los iconos son SVG propios de trazo, definidos en `ICONOS` y pintados
con `ico(nombre)`, que heredan el color del texto. La paleta es papel cálido con
tinta casi negra y un solo acento; los títulos y las cifras van en serif y la
interfaz en la tipografía del sistema. Todo el texto pasa 4.5:1 de contraste en
los dos modos.

## Sesión corta y diagramas

En el inicio hay un botón de **"Hoy solo tengo 5 minutos"**: ocho tarjetas (primero
las que marcó para repasar) y tres ejercicios (primero los fallados), uno a uno.
No marca ningún paso como hecho, porque sería mentira, pero **sí suma racha**: el
día que alguien llega cansado, cinco minutos valen más que abandonar.

La gramática ya no es un muro de texto. Quince días llevan un **diagrama** en
`gramatica.diagrama` (línea de tiempo, frase por bloques de color, tablas,
escalera de comparativos, el giro de la pasiva), se ven solo los dos primeros
párrafos y el resto queda plegado en "Más detalle". Los diagramas son HTML con
clases reutilizables (`.cinta`, `.tramos`, `.frasediag`, `.vs`, `.tabla2`,
`.escalera`, `.giro`), así que añadir uno nuevo no necesita imágenes.

## Recordatorio semanal

Quien deja de entrar recibe un correo. Las reglas están puestas para que no
moleste: **solo a quien lo acepta**, solo si lleva **tres días o más** sin
aparecer, **como mucho uno por semana**, y siempre con enlace de baja de un
clic. A quien está estudiando no se le escribe nunca.

El correo es concreto, no un "te echamos de menos": dice por qué día va,
cuántas palabras lleva y cuántas tiene marcadas para repasar, y ofrece la
sesión de cinco minutos como salida fácil.

Las piezas:

- `public.perfil` guarda si acepta avisos, cuándo se le escribió por última vez
  y un token para darse de baja sin iniciar sesión. Cada cuenta nueva estrena
  perfil por medio de un disparador.
- `public.destinatarios_aviso(dias)` decide a quién escribir y saca sus datos
  del progreso. Solo responde al servicio.
- La función `recordatorio` compone y envía. Admite **Resend** o **Brevo**; si
  no hay ninguno configurado funciona **en seco**: devuelve los correos que
  enviaría sin enviarlos, que sirve para revisarlos antes.
- `pg_cron` la llama los martes a las 15:12 UTC (10:12 en Colombia) con una
  clave guardada en `public.config`, así que nadie puede disparar envíos desde
  fuera.
- En Progreso hay un interruptor para apagarlo desde dentro de la app.

Para que empiece a enviar de verdad hace falta una clave de Resend o Brevo en
los secretos de la función (`RESEND_API_KEY` o `BREVO_API_KEY`) y el remitente
en `REMITENTE`. Sin eso no envía nada y no falla.

## Medición

La app anota en la tabla `public.eventos` qué se usa: cuándo se abre, qué día y
qué paso se termina, las notas de los exámenes, el nivel que dio la prueba y
**cuántas palabras** tiene cada texto. Nunca guarda el texto en sí, ni nada que
la persona escriba.

Reglas: cada quien solo puede anotar lo suyo y nadie puede leer la tabla. Si la
petición falla, el dato se pierde y la app sigue igual; medir nunca estorba.
Los eventos se mandan en lotes cada pocos segundos y también al cerrar la página.

Quien esté en la tabla `public.admins` ve un **panel** dentro de Progreso con lo
que hace falta para decidir: cuántas cuentas hay y cuántas están activas, qué
porcentaje vuelve al día siguiente, en qué paso se cae la gente, qué día del plan
es el muro (cuántos lo abren frente a cuántos lo terminan) y la nota media de
cada examen, que delata el contenido malo. Los datos los calcula la función
`public.panel()`, que solo responde a los admins.

## Cuenta y copia en la nube (Supabase)

En **Progreso** puedes crear una cuenta con correo y contraseña para que el
progreso te siga de un dispositivo a otro. Está hecho con `fetch` contra la API
REST de Supabase, así que la app sigue siendo un solo archivo sin librerías.

- Proyecto: `ingles-paso-a-paso` (`qimvmyiwkanqwyckuhwf`), región us-east-1.
- Tabla `public.progreso`: una fila por usuario (`user_id`, `datos` jsonb,
  `actualizado`), con RLS que solo deja ver y escribir la fila propia. La fecha
  la pone el servidor con un trigger.
- La clave que va en el HTML es la publicable; es pública a propósito y lo que
  protege los datos es el RLS.
- Al entrar: si la nube está vacía sube lo local, si el navegador está limpio se
  trae lo de la nube, y si ambos cambiaron pregunta cuál conservar. Después
  guarda solo, unos segundos después de cada cambio.
- Sin cuenta, sin conexión o sin `localStorage`, la app funciona igual.

Para desactivarlo, deja `NUBE.url` y `NUBE.key` vacíos en el HTML: desaparece la
cuenta y queda solo el guardado local.

## Cómo abrirla

Abre `index.html` con doble clic en cualquier navegador moderno. No necesita
servidor, instalación ni conexión a internet. Para usarla en el celular, copia
el archivo al teléfono y ábrelo, o súbelo a cualquier hosting estático.

El progreso se guarda en `localStorage`, es decir, en ese navegador y en ese
dispositivo. Si el navegador no permite guardar (modo privado, cookies
bloqueadas o almacenamiento lleno), la app lo avisa arriba y sigue funcionando,
pero el progreso se pierde al recargar.

## Cómo agregar una lección

Todo el contenido está en el arreglo `CURSO`, dentro de
`<script id="contenido">`, separado de la lógica. Para añadir el día 15, copia
el objeto de un día, cámbiale `dia: 15` y reemplaza su contenido:

```js
{
  dia: 15,
  titulo: "…",            // título del día
  foco: "…",              // una línea sobre el objetivo
  vocab: [ {w:"word", t:"traducción", e:"Example sentence.", et:"Traducción del ejemplo."} ],
  gramatica: {
    titulo: "…",
    explicacion: ["párrafo en español (admite <b> y <i>)"],
    ejemplos: [ {en:"…", es:"…"} ],
    ejercicios: [ {q:"Frase con ___", opciones:["a","b","c"], correcta:1, exp:"explicación"} ]
  },
  lectura: {
    titulo: "…",
    texto: ["párrafo 1", "párrafo 2"],
    glosario: {"word":"traducción"},   // se vuelven tocables en el texto
    preguntas: [ {q:"…", opciones:["…"], correcta:0, exp:"…"} ]
  },
  escritura: {
    tema: "…", instrucciones: "…", minPalabras: 70,
    lista: ["punto de autorrevisión"],
    modelo: "Texto modelo.\n\nSegundo párrafo."
  }
}
```

No hay que tocar nada más: las pantallas de inicio, plan, repaso y progreso
leen la longitud de `CURSO` y se ajustan solas. El plan se agrupa en semanas de
siete días automáticamente, así que un día 15 abriría una «Semana 3». Las claves del `glosario` deben
ir en minúsculas y ser una sola palabra; la app las busca dentro del texto.
El paso de escritura se marca como completo al llegar a `minPalabras`. Los exámenes no hay que
escribirlos: se generan a partir del vocabulario y de los ejercicios de gramática
del día, y el examen final reparte sus 30 preguntas entre todos los días que haya.
