import { Prisma } from '@prisma/client';
import { EntityType, ImageType } from '~/shared';
import { IMAGE_DETAIL_SELECT, IMAGE_OPTION_SELECT, IMAGE_SAFE_SELECT } from './image.select';

export type Association = {
  associations: ImageAssociation[];
  isOrphaned: boolean;
  usageCount: number;
};

export type ImageAssociation = {
  id: string;
  imageForEntityId: string;
  type: EntityType;
  name: string;
  label: string;
};

export type ImageFilterOptions = {
  imageType?: ImageType;
  entityType?: EntityType;
  showOrphanedOnly?: boolean;
  searchQuery?: string;
};

export type ConnectedState = {
  opened: boolean;
  imageId?: string;
  imageType?: ImageType;
  mode?: 'disconnect' | 'connect';
  onRefetch?: () => void;
};
export type ConnectedStateWithEntity = ConnectedState & {
  entityId?: string;
  entityType?: EntityType;
  imageForEntityId?: string;
  url?: string;
};

export type ImageOption = Prisma.ImageGetPayload<{ select: typeof IMAGE_OPTION_SELECT }>;
export type ImageSafe = Prisma.ImageGetPayload<{ select: typeof IMAGE_SAFE_SELECT }>;
export type ImageDetail = Prisma.ImageGetPayload<{ select: typeof IMAGE_DETAIL_SELECT }>;

export type ImageDetailWithAssociation = ImageDetail & Association;
