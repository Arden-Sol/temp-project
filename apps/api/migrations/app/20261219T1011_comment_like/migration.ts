#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2fb3140777db0b6cf17531c06ff1f4975e51e346ca1b68d07927618d2bbf8557/contract';
import endContract from '../../snapshots/2fb3140777db0b6cf17531c06ff1f4975e51e346ca1b68d07927618d2bbf8557/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/af33399691eb355ecb21c1bda48163e4940fdee9c0422552fb8d3e9e6004392a/contract';
import startContract from '../../snapshots/af33399691eb355ecb21c1bda48163e4940fdee9c0422552fb8d3e9e6004392a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'CommentLike',
        columns: [
          col('commentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['commentId', 'userId'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CommentLike',
        index: 'CommentLike_commentId_idx_b5a4f615',
        columns: ['commentId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CommentLike',
        index: 'CommentLike_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CommentLike',
        foreignKey: {
          name: 'CommentLike_commentId_fkey',
          columns: ['commentId'],
          references: { schema: 'public', table: 'Comment', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CommentLike',
        foreignKey: {
          name: 'CommentLike_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
