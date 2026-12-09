// Frozen user-supplied Arca wiki snapshot. No network access or external supplementation.
// arca.generated.json is built from arca-snapshot.json by `npm run gen:arca`
// (scripts/build-arca-targets.mjs + arca.parse.ts). Do not edit the generated file by hand.
import generated from './arca.generated.json';
import type { CharacterId } from '../ids';
import type { ArcaGenerated } from './arca.parse';
import type { BuildTargetBaseline } from './types';

const data = generated as unknown as ArcaGenerated;

export const ARCA_SOURCE_URL = data.source.url;
export const ARCA_SOURCE_UPDATED_AT = data.source.updatedAt;
export const ARCA_CHECKED_AT = data.source.checkedAt;
export const ARCA_SNAPSHOT_SHA256 = data.source.sha256;
export const ARCA_UPDATE_POLICY = 'manual-user-request' as const;

export const arcaBuildTargetBaselines: Partial<Record<CharacterId, BuildTargetBaseline>> = data.baselines;
