#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9ff7cbccb97bb576db354802631b20d3807c96523ebd57e4f217e48afa4afc6f/contract';
import startContract from '../../snapshots/9ff7cbccb97bb576db354802631b20d3807c96523ebd57e4f217e48afa4afc6f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/af33399691eb355ecb21c1bda48163e4940fdee9c0422552fb8d3e9e6004392a/contract';
import endContract from '../../snapshots/af33399691eb355ecb21c1bda48163e4940fdee9c0422552fb8d3e9e6004392a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Content',
        column: col('viewCount', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
