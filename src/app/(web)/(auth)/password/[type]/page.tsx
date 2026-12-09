import { redirect } from 'next/navigation';
import { getServerAuthSession } from '~/server/auth';
import { CHANGE_PASSWORD_ROUTE, RESET_PASSWORD_ROUTE } from '~/shared/constants/auth.constants';
import { PageAuthProps } from '../../utils/types';
import PasswordActionForm from './components/password-action-form';
import PasswordResetForm from './components/password-reset-form';

export default async function PasswordActionPage(props: PageAuthProps) {
  const type = props.params.type;
  const isChangePassword = CHANGE_PASSWORD_ROUTE.includes(type);
  const isResetPassword = RESET_PASSWORD_ROUTE.includes(type);

  const session = isChangePassword ? await getServerAuthSession() : undefined;

  if (isChangePassword && !session) return redirect('/unauthorized');

  if (isResetPassword) {
    return <PasswordResetForm pageProps={props} />;
  }

  return <PasswordActionForm type={type} />;
}
