import { addressSchema, bankAccountSchema, type Address, type BankAccount } from "@pontinho/api-contract";
import { Prisma } from "../../../generated/prisma/client.ts";
import type { DatabaseClient } from "../../../common/database/database-client.ts";
import { fromIsoDate, toIsoDate } from "../../../common/database/dates.ts";

const userSelect = {
  id: true,
  email: true,
  nickname: true,
  fullName: true,
  cpf: true,
  birthDate: true,
  phone: true,
  address: true,
  bankAccount: true,
  photoPath: true,
  pixKeyRegisteredAt: true,
  pixSettlement: true,
  active: true,
} satisfies Prisma.UserSelect;

type UserRow = Prisma.UserGetPayload<{ select: typeof userSelect }>;

export interface UserRecord {
  id: string;
  email: string;
  nickname: string | null;
  fullName: string | null;
  cpf: string | null;
  birthDate: string | null;
  phone: string | null;
  address: Address | null;
  bankAccount: BankAccount | null;
  photoPath: string | null;
  pixKeyRegisteredAt: Date | null;
  pixSettlement: boolean;
  active: boolean;
}

interface FindOrCreateInput {
  id: string;
  email: string;
}

interface FindByIdInput {
  id: string;
}

interface FindByIdsInput {
  ids: string[];
}

interface RegisterInput {
  id: string;
  fullName: string;
  cpf: string;
  birthDate: string;
  phone: string;
  nickname: string;
}

interface UpdateInput {
  id: string;
  nickname?: string;
  phone?: string;
  address?: Address | null;
  photoPath?: string;
}

interface UpdateEmailInput {
  id: string;
  email: string;
}

interface RegisterPixKeyInput {
  id: string;
  registeredAt: Date;
}

interface SaveBankAccountInput {
  id: string;
  bankAccount: BankAccount;
}

interface DeactivateInput {
  id: string;
  deactivatedAt: Date;
}

interface LockByIdsInput {
  ids: string[];
}

function toRecord(row: UserRow): UserRecord {
  return { ...row, birthDate: row.birthDate ? toIsoDate({ date: row.birthDate }) : null, address: addressSchema.nullable().parse(row.address), bankAccount: bankAccountSchema.nullable().parse(row.bankAccount) };
}

export class UsersRepository {
  private readonly client: DatabaseClient;

  constructor({ client }: { client: DatabaseClient }) {
    this.client = client;
  }

  async findOrCreate({ id, email }: FindOrCreateInput): Promise<UserRecord> {
    const existing = await this.findById({ id });
    if (existing) {
      return existing;
    }
    await this.client.user.createMany({ data: [{ id, email }], skipDuplicates: true });
    const row = await this.client.user.findUniqueOrThrow({ where: { id }, select: userSelect });
    return toRecord(row);
  }

  async findById({ id }: FindByIdInput): Promise<UserRecord | null> {
    const row = await this.client.user.findUnique({ where: { id }, select: userSelect });
    return row ? toRecord(row) : null;
  }

  async findByIds({ ids }: FindByIdsInput): Promise<UserRecord[]> {
    const rows = await this.client.user.findMany({ where: { id: { in: ids } }, select: userSelect });
    return rows.map(toRecord);
  }

  async register({ id, fullName, cpf, birthDate, phone, nickname }: RegisterInput): Promise<UserRecord | null> {
    const { count } = await this.client.user.updateMany({
      where: { id, cpf: null },
      data: { fullName, cpf, birthDate: fromIsoDate({ isoDate: birthDate }), phone, nickname },
    });
    if (count === 0) {
      return null;
    }
    return this.findById({ id });
  }

  async update({ id, nickname, phone, address, photoPath }: UpdateInput): Promise<UserRecord> {
    const data = { nickname, phone, photoPath, address: address === null ? Prisma.DbNull : address };
    const row = await this.client.user.update({ where: { id }, data, select: userSelect });
    return toRecord(row);
  }

  async updateEmail({ id, email }: UpdateEmailInput): Promise<void> {
    await this.client.user.update({ where: { id }, data: { email } });
  }

  async registerPixKey({ id, registeredAt }: RegisterPixKeyInput): Promise<void> {
    await this.client.user.updateMany({ where: { id, pixKeyRegisteredAt: null }, data: { pixKeyRegisteredAt: registeredAt } });
  }

  async saveBankAccount({ id, bankAccount }: SaveBankAccountInput): Promise<void> {
    await this.client.user.update({ where: { id }, data: { bankAccount } });
  }

  async deactivate({ id, deactivatedAt }: DeactivateInput): Promise<void> {
    await this.client.user.update({ where: { id }, data: { active: false, deactivatedAt } });
  }

  async lockByIds({ ids }: LockByIdsInput): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    await this.client.$queryRaw`
      SELECT id FROM users WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE
    `;
  }
}
