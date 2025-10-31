import { useTranslation } from 'react-i18next';

const LoadingScreen = () => {
  const { t } = useTranslation();
  
  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 relative">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-navy border-opacity-20 rounded-full"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-t-navy border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="mt-4 text-navy font-medium">
          {t('common.loading')}
        </h2>
      </div>
    </div>
  );
};

export default LoadingScreen;