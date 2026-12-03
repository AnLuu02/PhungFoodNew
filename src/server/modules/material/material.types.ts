import { Prisma } from '@prisma/client';
import { MATERIAL_DETAIL_SELECT, MATERIAL_OPTION_SELECT, MATERIAL_SAFE_SELECT } from './material.select';

export type MaterialOption = Prisma.MaterialGetPayload<{ select: typeof MATERIAL_OPTION_SELECT }>;
export type MaterialDetail = Prisma.MaterialGetPayload<{ select: typeof MATERIAL_DETAIL_SELECT }>;
export type MaterialSafe = Prisma.MaterialGetPayload<{ select: typeof MATERIAL_SAFE_SELECT }>;
