import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash } from 'crypto';
import prisma from '../../config/db.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

// Token almacenado como SHA-256 determinístico (para lookup), no bcrypt
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, nombre: user.nombre },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
  const refreshToken = jwt.sign(
    { id: user.id },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
  return { accessToken, refreshToken };
}

function mapUserPayload(user) {
  const { password_hash, ...rest } = user
  return {
    id: rest.id,
    email: rest.email,
    nombre: rest.nombre,
    telefono: rest.telefono,
    avatar_url: rest.avatar_url,
    moneda_default: rest.moneda_default,
    zona_horaria: rest.zona_horaria,
    idioma: rest.idioma,
    tema_preferido: rest.tema_preferido,
    email_verificado: rest.email_verificado,
    activo: rest.activo,
    ultimo_login: rest.ultimo_login,
    created_at: rest.created_at,
    updated_at: rest.updated_at,
  }
}

export async function register({ nombre, email, password }) {
  const existing = await prisma.usuarios.findUnique({ where: { email } });
  if (existing) throw new AppError('El email ya está registrado', 400);

  const password_hash = await bcrypt.hash(password, 10);
  const user = await prisma.usuarios.create({
    data: { nombre, email, password_hash },
  });

  try {
    await prisma.$executeRaw`SELECT sp_crear_categorias_default(${user.id}::integer)`;
  } catch (err) {
    console.warn('No se pudo ejecutar sp_crear_categorias_default:', err.message);
  }

  const { accessToken, refreshToken } = generateTokens(user);
  const expiraEn = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refresh_tokens.create({
    data: { usuario_id: user.id, token_hash: hashToken(refreshToken), expira_en: expiraEn },
  });

  return {
    accessToken,
    refreshToken,
    usuario: mapUserPayload(user),
  };
}

export async function login({ email, password }) {
  const user = await prisma.usuarios.findUnique({ where: { email } });
  if (!user) throw new AppError('Credenciales inválidas', 401);

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AppError('Credenciales inválidas', 401);

  const { accessToken, refreshToken } = generateTokens(user);
  const expiraEn = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refresh_tokens.create({
    data: { usuario_id: user.id, token_hash: hashToken(refreshToken), expira_en: expiraEn },
  });

  await prisma.usuarios.update({
    where: { id: user.id },
    data: { ultimo_login: new Date() },
  });

  return {
    accessToken,
    refreshToken,
    usuario: mapUserPayload(user),
  };
}

export async function refresh({ refreshToken, refresh_token }) {
  const token = refreshToken || refresh_token;
  let payload;
  try {
    payload = jwt.verify(token, env.jwtRefreshSecret);
  } catch {
    throw new AppError('Refresh token inválido o expirado', 401);
  }

  const stored = await prisma.refresh_tokens.findFirst({
    where: {
      token_hash: hashToken(token),
      usuario_id: payload.id,
      revocado: false,
      expira_en: { gt: new Date() },
    },
  });
  if (!stored) throw new AppError('Refresh token no válido', 401);

  const user = await prisma.usuarios.findUnique({ where: { id: payload.id } });
  if (!user) throw new AppError('Usuario no encontrado', 401);

  const accessToken = jwt.sign(
    { id: user.id, email: user.email, nombre: user.nombre },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return { accessToken };
}

export async function logout({ refreshToken, refresh_token }) {
  const token = refreshToken || refresh_token;
  let payload;
  try {
    payload = jwt.verify(token, env.jwtRefreshSecret);
  } catch {
    return; // token inválido — nada que revocar
  }

  await prisma.refresh_tokens.updateMany({
    where: { token_hash: hashToken(token), usuario_id: payload.id },
    data: { revocado: true },
  });
}
