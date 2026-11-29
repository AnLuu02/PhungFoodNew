import { Prisma } from '@prisma/client';
import { CONTACT_SAFE_SELECT } from './contact.select';

export type ContactSafe = Prisma.ContactGetPayload<{ select: typeof CONTACT_SAFE_SELECT }>;
