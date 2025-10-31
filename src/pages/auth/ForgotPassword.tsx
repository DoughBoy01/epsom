import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { School, ArrowLeft } from 'lucide-react';

import LanguageSwitcher from '../../components/common/LanguageSwitcher';
import { useAuthStore } from '../../stores/authStore';

const ForgotPassword = () => {
  const { t } = useTranslation();
  const { resetPassword, loading } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (!email) {
      setErrorMsg(t('auth.invalidEmail'));
      return;
    }

    const { error } = await resetPassword(email);
    if (error) {
      setErrorMsg(error);
    } else {
      setSuccess(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <School size={48} className="text-navy" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
          {t('auth.resetPassword')}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {t('auth.resetInstructions')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {errorMsg && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4 text-red-700">
              <p>{errorMsg}</p>
            </div>
          )}
          
          {success && (
            <div className="mb-4 bg-green-50 border-l-4 border-green-400 p-4 text-green-700">
              <p>{t('common.success')} {t('auth.loginInstead')}</p>
            </div>
          )}
          
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {t('auth.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-1"
                disabled={success}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || success}
                className="w-full btn btn-primary"
              >
                {loading ? t('common.loading') : t('auth.resetPassword')}
              </button>
            </div>
          </form>

          <div className="mt-6 flex items-center justify-center">
            <Link
              to="/login"
              className="flex items-center text-sm font-medium text-navy hover:text-navy-light"
            >
              <ArrowLeft size={16} className="mr-1" />
              {t('auth.loginInstead')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;