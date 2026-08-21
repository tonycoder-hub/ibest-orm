import localUnitTest from './LocalUnit.test';
import publicExportTest from './PublicExport.test';

export default function testsuite() {
  localUnitTest();
  publicExportTest();
}