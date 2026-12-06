import { NitroModules } from 'react-native-nitro-modules';
import type { NitroApplePcc } from './NitroApplePcc.nitro';

const NitroApplePccHybridObject =
  NitroModules.createHybridObject<NitroApplePcc>('NitroApplePcc');

export function multiply(a: number, b: number): number {
  return NitroApplePccHybridObject.multiply(a, b);
}
