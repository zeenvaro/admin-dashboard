import {getRequestConfig} from 'next-intl/server';

export default getRequestConfig(async ({requestLocale}) => {
  // Get locale from request, default to 'ar'
  // In next-intl v3.22+, we use requestLocale
  const locale = await requestLocale;
  const safeLocale = locale || 'ar';

  return {
    locale: safeLocale,
    messages: (await import(`../messages/${safeLocale}.json`)).default
  };
});
