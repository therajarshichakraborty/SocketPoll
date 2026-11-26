import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  createUserRepository,
  findUserByEmailRepository,
  findUserByIdRepository,
} from "./auth.repository";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../common/utils/api.error";
import { pgCode, PG } from "../../common/utils/errorHandler";
import { RegisterDTO, LoginDTO } from "./auth.dto";
import { env } from "../../common/config/env.config";

const BCRYPT_ROUNDS = 12;
// A real hash compared against when the email doesn't exist, so login latency
// doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync("timing-safe-placeholder", BCRYPT_ROUNDS);

function signToken(payload: { id: string; email: string }) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN || "7d",
  } as jwt.SignOptions);
}

export async function registerService(data: RegisterDTO) {
  const existing = await findUserByEmailRepository(data.email);
  if (existing) throw new ConflictError("An account with this email already exists");

  const password = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

  try {
    const user = await createUserRepository({ name: data.name, email: data.email, password });
    return { user, token: signToken({ id: user.id, email: user.email }) };
  } catch (err) {
    // Two concurrent sign-ups with the same email: the unique index wins the race.
    if (pgCode(err) === PG.UNIQUE_VIOLATION) {
      throw new ConflictError("An account with this email already exists");
    }
    throw err;
  }
}

export async function loginService(data: LoginDTO) {
  const user = await findUserByEmailRepository(data.email);
  const isMatch = await bcrypt.compare(data.password, user?.password ?? DUMMY_HASH);
  if (!user || !user.password || !isMatch) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const { password: _password, ...safeUser } = user;
  return { user: safeUser, token: signToken({ id: user.id, email: user.email }) };
}

export async function getMeService(userId: string) {
  const user = await findUserByIdRepository(userId);
  if (!user) throw new NotFoundError("User");
  return user;
}
