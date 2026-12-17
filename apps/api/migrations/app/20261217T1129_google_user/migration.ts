#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5c222a47caf5d7ef095c63013e2365f0b1b939c88892dc7bcb08f9107f9d25f1/contract';
import endContract from '../../snapshots/5c222a47caf5d7ef095c63013e2365f0b1b939c88892dc7bcb08f9107f9d25f1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/85c677e2bef9730f141aef5a0d3f4a350403fb8cc21e60b668ccaf3776eb62aa/contract';
import startContract from '../../snapshots/85c677e2bef9730f141aef5a0d3f4a350403fb8cc21e60b668ccaf3776eb62aa/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'User', column: 'password' }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('photoUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('role', 'text', {
          notNull: true,
          default: lit('Member'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('tokenVersion', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'User',
        column: 'googleId',
        type: 'text',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_role_check_58a01c05',
        expression: sql`"role" IN ('Member', 'Admin')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_googleId_key',
        columns: ['googleId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
