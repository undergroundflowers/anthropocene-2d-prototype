/**
 * Backwards-compat shim. The v3 prototype replaces the 3D mannequin with a
 * 2D image stage. All existing call sites import { Mannequin3DStage } from
 * './Mannequin3D' — re-export from here so nothing else has to change.
 */
export { Mannequin3DStage, Mannequin2DStage } from './Mannequin2D';
