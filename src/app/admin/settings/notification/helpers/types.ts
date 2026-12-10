import { NotificationDetail } from '~/shared';

export type SendNotificationStateProps = {
  open: boolean;
  typeAction: 'create' | 'update' | 'template';
  recipient?: 'all' | 'individual' | undefined;
  notification?: NotificationDetail;
};
