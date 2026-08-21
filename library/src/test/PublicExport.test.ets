import { describe, it, expect } from '@ohos/hypium';
import * as IndexApi from '../../Index';
import * as EtsNextApi from '../main/ets-next';

const FORBIDDEN_EXPORTS: string[] = [
  'runAllTests',
  'getTestStats',
  'runAllIntegrationTests',
  'runIntegrationTests',
  'runPerformanceTests',
  'runRelationTests',
  'getRelationTestStats',
  'runUtilsTests',
  'TestSuite',
  'TestStats',
  'TestResult',
  'RelationTestSuite',
  'RelationTestStats',
  'RelationTestResult',
  'IntegrationTestStats',
  'PerformanceResult'
];

function exportedValue(mod: ESObject, name: string): ESObject | undefined {
  return mod[name];
}

export default function publicExportTest() {
  describe('public Index / ets-next entry', () => {
    it('does not export runAllTests', 0, () => {
      expect(exportedValue(IndexApi as ESObject, 'runAllTests')).assertUndefined();
      expect(exportedValue(EtsNextApi as ESObject, 'runAllTests')).assertUndefined();
    });

    it('does not export test suites or runners', 0, () => {
      for (let i = 0; i < FORBIDDEN_EXPORTS.length; i++) {
        const name = FORBIDDEN_EXPORTS[i];
        expect(exportedValue(IndexApi as ESObject, name)).assertUndefined();
        expect(exportedValue(EtsNextApi as ESObject, name)).assertUndefined();
      }
    });

    it('still exports production API', 0, () => {
      expect((IndexApi as ESObject).ORM === undefined).assertFalse();
      expect((EtsNextApi as ESObject).ORM === undefined).assertFalse();
      expect((IndexApi as ESObject).camelToSnake === undefined).assertFalse();
      expect((EtsNextApi as ESObject).camelToSnake === undefined).assertFalse();
    });
  });
}
