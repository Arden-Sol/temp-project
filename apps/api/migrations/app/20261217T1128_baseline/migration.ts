#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/85c677e2bef9730f141aef5a0d3f4a350403fb8cc21e60b668ccaf3776eb62aa/contract';
import endContract from '../../snapshots/85c677e2bef9730f141aef5a0d3f4a350403fb8cc21e60b668ccaf3776eb62aa/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Content',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('areaCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('closedDaysEn', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('closedDaysKo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('endDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('feeEn', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('feeKo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('homepageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isPrivate', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('latitude', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('longitude', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('overviewEn', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('overviewKo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('representativeImageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sourceContentTypeId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('startDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('titleEn', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('titleKo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('usageHoursEn', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('usageHoursKo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('Content_category_check_10c2939d', sql`"category" IN ('Event', 'Place')`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ContentImage',
        columns: [
          col('contentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imageUrl', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('publicNuriType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('thumbnailUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ContentImage_publicNuriType_check_7cf81c33',
            sql`"publicNuriType" IN ('Type1', 'Type2', 'Type3', 'Type4', 'Unknown')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ContentImage',
        index: 'ContentImage_contentId_idx_37b207ad',
        columns: ['contentId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ContentImage',
        foreignKey: {
          name: 'ContentImage_contentId_fkey',
          columns: ['contentId'],
          references: { schema: 'public', table: 'Content', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
