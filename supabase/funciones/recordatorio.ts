// Recordatorio semanal para quien dejó de entrar.
// Reglas: solo a quien lo acepta, solo si lleva días sin aparecer, como mucho
// uno por semana, y siempre con enlace de baja. Si no hay proveedor de correo
// configurado, funciona en seco: compone los mensajes y los devuelve sin enviar.

const URL_APP = "https://ingles-paso-a-paso.santicris232.workers.dev";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const BREVO = Deno.env.get("BREVO_API_KEY") ?? "";
const REMITENTE = Deno.env.get("REMITENTE") ?? "Inglés paso a paso <onboarding@resend.dev>";

type Persona = {
  user_id: string; email: string; token: string;
  dias_sin_entrar: number; dias_completos: number;
  palabras: number; por_repasar: number; racha: number; nunca_empezo: boolean;
};

async function sql(ruta: string, opciones: RequestInit = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...opciones,
    headers: {
      apikey: SERVICIO, Authorization: `Bearer ${SERVICIO}`,
      "Content-Type": "application/json", ...(opciones.headers || {})
    }
  });
  if (!r.ok) throw new Error(`${ruta}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : await r.json();
}

// La clave vive en la base, no en una variable de entorno: así el cron y la
// función comparten la misma sin que nadie tenga que copiarla a mano.
let claveGuardada: string | null = null;
async function claveCron(): Promise<string> {
  if (claveGuardada !== null) return claveGuardada;
  try {
    const f = await sql("config?clave=eq.clave_cron&select=valor");
    claveGuardada = (f && f[0] && f[0].valor) || "";
  } catch (_e) { claveGuardada = ""; }
  return claveGuardada;
}

function plural(n: number, uno: string, varios: string) {
  return n + " " + (n === 1 ? uno : varios);
}

function mensaje(p: Persona) {
  const baja = `${SUPABASE_URL}/functions/v1/recordatorio?baja=${p.token}`;
  let asunto: string, primera: string;

  if (p.dias_completos === 0) {
    asunto = "Tu primera lección sigue ahí";
    primera = p.palabras > 0
      ? `Empezaste y marcaste ${plural(p.palabras, "palabra", "palabras")}, pero todavía no has terminado un día completo.`
      : "Creaste la cuenta pero aún no has hecho la primera lección.";
  } else {
    asunto = `Vas por el día ${p.dias_completos + 1}`;
    primera = `Llevas ${plural(p.dias_completos, "día completo", "días completos")} y ${plural(p.palabras, "palabra aprendida", "palabras aprendidas")}.`;
  }

  const partes: string[] = [];
  if (p.dias_sin_entrar >= 2) partes.push(`Hace ${p.dias_sin_entrar} días que no entras.`);
  partes.push(primera);
  if (p.por_repasar > 0) {
    partes.push(`Tienes ${plural(p.por_repasar, "palabra marcada", "palabras marcadas")} para repasar esperándote.`);
  }

  const texto =
`Hola,

${partes.join(" ")}

Si hoy no tienes tiempo, en el inicio hay una sesión de cinco minutos que
mantiene tu racha: ocho palabras y tres ejercicios, nada más.

Entrar: ${URL_APP}

—
Si prefieres no recibir estos recordatorios, dilo aquí y no te escribimos más:
${baja}`;

  const html =
`<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:16px;line-height:1.6;color:#191917;max-width:520px">
  <p>Hola,</p>
  <p>${partes.join(" ")}</p>
  <p>Si hoy no tienes tiempo, en el inicio hay una <b>sesión de cinco minutos</b> que
  mantiene tu racha: ocho palabras y tres ejercicios, nada más.</p>
  <p style="margin:26px 0">
    <a href="${URL_APP}" style="background:#1B1B19;color:#FDFCFA;text-decoration:none;
       padding:12px 22px;border-radius:12px;display:inline-block">Seguir donde lo dejé</a>
  </p>
  <p style="font-size:13px;color:#6B6660;border-top:1px solid #E7E3DB;padding-top:14px">
    Si prefieres no recibir estos recordatorios,
    <a href="${baja}" style="color:#6B6660">dilo aquí</a> y no te escribimos más.
  </p>
</div>`;

  return { asunto, texto, html };
}

async function enviar(destino: string, asunto: string, texto: string, html: string) {
  if (RESEND) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: REMITENTE, to: [destino], subject: asunto, text: texto, html })
    });
    if (!r.ok) throw new Error("Resend " + r.status + " " + (await r.text()).slice(0, 200));
    return "resend";
  }
  if (BREVO) {
    const m = REMITENTE.match(/^(.*)<(.+)>$/);
    const remit = m ? { name: m[1].trim(), email: m[2].trim() } : { email: REMITENTE };
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": BREVO, "Content-Type": "application/json" },
      body: JSON.stringify({ sender: remit, to: [{ email: destino }], subject: asunto,
                             textContent: texto, htmlContent: html })
    });
    if (!r.ok) throw new Error("Brevo " + r.status + " " + (await r.text()).slice(0, 200));
    return "brevo";
  }
  return "";   // sin proveedor: no se envía nada
}


function pagina(titulo: string, cuerpo: string) {
  return new Response(
`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title></head>
<body style="font-family:system-ui,sans-serif;background:#FBFAF8;color:#191917;
             display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center">
<div style="max-width:420px">
  <h1 style="font-family:Georgia,serif;font-weight:600">${titulo}</h1>
  <p style="color:#6B6660;line-height:1.6">${cuerpo}</p>
  <p><a href="${URL_APP}" style="color:#191917">Volver a la app</a></p>
</div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } });
}

Deno.serve(async (req) => {
  const url = new URL(req.url);

  // Baja: un clic desde el correo, sin iniciar sesión
  const baja = url.searchParams.get("baja");
  if (baja) {
    let filas: unknown[] | null = null;
    try {
      filas = await sql(`perfil?token=eq.${encodeURIComponent(baja)}`, {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ avisos: false })
      });
    } catch (_e) { filas = null; }
    if (filas && filas.length) {
      return pagina("Listo, no te escribimos más",
        "Hemos apagado los recordatorios de esta cuenta. Puedes volver a activarlos desde Progreso cuando quieras.");
    }
    return pagina("Ese enlace no vale",
      "No hemos encontrado ninguna cuenta con ese enlace. Puedes apagar los recordatorios desde Progreso dentro de la app.");
  }

  // Envío: solo con la clave que comparten el cron y esta función
  const esperada = await claveCron();
  if (!esperada || req.headers.get("x-clave") !== esperada) {
    return new Response("No autorizado", { status: 401 });
  }

  /* Envío de prueba a una sola dirección, para comprobar la configuración
     sin esperar a que alguien lleve tres días sin entrar. */
  const prueba = url.searchParams.get("prueba");
  if (prueba) {
    const falsa: Persona = {
      user_id: "", email: prueba, token: "prueba",
      dias_sin_entrar: 5, dias_completos: 3, palabras: 47, por_repasar: 6,
      racha: 0, nunca_empezo: false
    };
    const m = mensaje(falsa);
    if (!RESEND && !BREVO) {
      return Response.json({ modo: "en seco", asunto: m.asunto, texto: m.texto });
    }
    try {
      const via = await enviar(prueba, m.asunto, m.texto, m.html);
      return Response.json({ modo: "enviado", para: prueba, via, asunto: m.asunto });
    } catch (e) {
      return Response.json({ modo: "falló", para: prueba, error: String(e).slice(0, 400) }, { status: 502 });
    }
  }

  const seco = url.searchParams.get("previo") === "1" || (!RESEND && !BREVO);
  const dias = Number(url.searchParams.get("dias") ?? "3");

  const gente: Persona[] = await sql("rpc/destinatarios_aviso", {
    method: "POST", body: JSON.stringify({ dias_inactivo: dias })
  });

  const salida: unknown[] = [];
  let enviados = 0;
  for (const p of gente) {
    const m = mensaje(p);
    if (seco) {
      salida.push({ para: p.email, asunto: m.asunto, texto: m.texto });
      continue;
    }
    try {
      const via = await enviar(p.email, m.asunto, m.texto, m.html);
      await sql(`perfil?user_id=eq.${p.user_id}`, {
        method: "PATCH", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ ultimo_aviso: new Date().toISOString() })
      });
      enviados++;
      salida.push({ para: p.email, asunto: m.asunto, via });
    } catch (e) {
      salida.push({ para: p.email, error: String(e).slice(0, 200) });
    }
  }

  return Response.json({
    modo: seco ? (RESEND || BREVO ? "previo" : "en seco: falta configurar el proveedor de correo") : "enviado",
    candidatos: gente.length, enviados, detalle: salida
  });
});
