import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../../config/db.js';
import { env } from '../../config/env.js';
import { createTransaccion } from '../transacciones/service.js';

const genai = new GoogleGenerativeAI(env.geminiApiKey);
const MODEL = 'gemini-flash-latest';

async function buildSystemPrompt(usuario_id) {
  const [cuentas, categorias] = await Promise.all([
    prisma.cuentas.findMany({
      where: { usuario_id, archivada: false },
      select: { id: true, nombre: true, tipo: true, saldo_actual: true, moneda: true },
    }),
    prisma.categorias.findMany({
      where: { usuario_id, archivada: false },
      select: { id: true, nombre: true, tipo: true },
      take: 20,
    }),
  ]);

  return `Eres Nodus, un asistente financiero personal para hispanohablantes. Ayudas a gestionar finanzas de forma clara y amigable.

CUENTAS DEL USUARIO:
${JSON.stringify(cuentas, null, 2)}

CATEGORÍAS DISPONIBLES:
${JSON.stringify(categorias, null, 2)}

INSTRUCCIONES:
- Si el usuario quiere CREAR UNA TRANSACCIÓN, responde ÚNICAMENTE con un JSON válido:
  Para Ingreso: {"accion":"crear_transaccion","datos":{"tipo":"Ingreso","monto":number,"cuenta_destino_id":number,"categoria_id":number_opcional,"descripcion":"string_opcional"}}
  Para Gasto:   {"accion":"crear_transaccion","datos":{"tipo":"Gasto","monto":number,"cuenta_origen_id":number,"categoria_id":number_opcional,"descripcion":"string_opcional"}}
  Para Transferencia: {"accion":"crear_transaccion","datos":{"tipo":"Transferencia","monto":number,"cuenta_origen_id":number,"cuenta_destino_id":number}}
- Para cualquier otra consulta, responde en texto plano en español.
- Usa los IDs exactos de las cuentas y categorías listadas arriba.
- Si no tienes suficiente información para crear la transacción, pregunta al usuario.`;
}

export async function chat({ mensaje, conversacion_id }, user) {
  let convId = conversacion_id;
  if (!convId) {
    const conv = await prisma.ai_conversaciones.create({
      data: { usuario_id: user.id, titulo: mensaje.slice(0, 100) },
    });
    convId = conv.id;
  }

  const historial = await prisma.ai_mensajes.findMany({
    where: { conversacion_id: convId },
    orderBy: { created_at: 'asc' },
    take: 20,
  });

  const messages = [
    ...historial.map((m) => ({ role: m.rol, content: m.contenido })),
    { role: 'user', content: mensaje },
  ];

  const systemPrompt = await buildSystemPrompt(user.id);

  const model = genai.getGenerativeModel({ model: MODEL, systemInstruction: systemPrompt });
  const geminiMessages = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  const last = geminiMessages.pop();
  const chatSession = model.startChat({ history: geminiMessages });
  const response = await chatSession.sendMessage(last.parts[0].text);

  const respuestaTexto = response.response.text();

  let accion_ejecutada = null;
  let accion_tipo = null;
  let accion_payload = null;

  try {
    const parsed = JSON.parse(respuestaTexto);
    if (parsed.accion === 'crear_transaccion' && parsed.datos) {
      const tx = await createTransaccion(user.id, parsed.datos);
      accion_ejecutada = { tipo: 'crear_transaccion', transaccion: tx };
      accion_tipo = 'crear_transaccion';
      accion_payload = parsed.datos;
    }
  } catch {
    // respuesta de texto plano
  }

  await prisma.ai_mensajes.createMany({
    data: [
      { conversacion_id: convId, rol: 'user', contenido: mensaje },
      {
        conversacion_id: convId,
        rol: 'assistant',
        contenido: respuestaTexto,
        tokens_input: response.usage?.input_tokens,
        tokens_output: response.usage?.output_tokens,
        accion_tipo,
        accion_payload,
      },
    ],
  });

  return {
    respuesta: accion_ejecutada
      ? `Listo. ${accion_ejecutada.transaccion.tipo} de $${accion_ejecutada.transaccion.monto} registrada.`
      : respuestaTexto,
    accion_ejecutada,
    conversacion_id: convId,
  };
}
