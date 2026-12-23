# Inglés en 7 días — leer y escribir

Aplicación web para hispanohablantes de nivel básico. Un plan de 7 días con
vocabulario, gramática, lectura y escritura. Interfaz en español, práctica en inglés.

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
`<script id="contenido">`, separado de la lógica. Para añadir el día 8, copia
el objeto de un día, cámbiale `dia: 8` y reemplaza su contenido:

```js
{
  dia: 8,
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
leen la longitud de `CURSO` y se ajustan solas. Las claves del `glosario` deben
ir en minúsculas y ser una sola palabra; la app las busca dentro del texto.
El paso de escritura se marca como completo al llegar a `minPalabras`.
