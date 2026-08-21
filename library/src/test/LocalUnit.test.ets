import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from '@ohos/hypium';
import { Table } from '../main/ets-next/decorator/Table';
import { Column, PrimaryKey } from '../main/ets-next/decorator/Column';
import { ColumnType } from '../main/ets-next/types';
import { metadataStorage } from '../main/ets-next/types/metadata';

// Stacked as in ibestservices/ibest-orm#5: Column is applied first, then PrimaryKey.
@Table()
class WxIdPrimaryKeyHostEntity {
  @PrimaryKey({ autoIncrement: false })
  @Column({ name: 'id', type: ColumnType.INTEGER })
  wx_id: number = 0;
}

export default function localUnitTest() {
  describe('PrimaryKeyColumnMerge', () => {
    beforeAll(() => {
    });
    beforeEach(() => {
    });
    afterEach(() => {
    });
    afterAll(() => {
    });

    it('Column_name_id_plus_PrimaryKey_keeps_name_id', 0, () => {
      const meta = metadataStorage.getEntityMetadata(WxIdPrimaryKeyHostEntity);
      expect(meta !== undefined).assertTrue();
      let colName = '';
      let isPrimaryKey = false;
      let isAutoIncrement = true;
      let colType = '';
      if (meta !== undefined) {
        for (let i = 0; i < meta.columns.length; i++) {
          const col = meta.columns[i];
          if (col.propertyKey === 'wx_id') {
            colName = col.name;
            isPrimaryKey = col.isPrimaryKey;
            isAutoIncrement = col.isAutoIncrement;
            colType = col.type;
            break;
          }
        }
      }
      expect(colName).assertEqual('id');
      expect(isPrimaryKey).assertTrue();
      expect(isAutoIncrement).assertFalse();
      expect(colType).assertEqual(ColumnType.INTEGER);
    });
  });
}
