const fs = require('fs');
const path = require('path');

function updateMetadata(relPath, namespace) {
  const full = path.join('src/app/[locale]', relPath);
  if (!fs.existsSync(full)) return;
  
  let content = fs.readFileSync(full, 'utf8');
  
  // Remove the static metadata export
  content = content.replace(/export const metadata: Metadata = \{\n[\s\S]*?\};\n/, '');
  
  // Check if we need to import getTranslations
  if (!content.includes('getTranslations')) {
    content = content.replace("import { useTranslations } from 'next-intl';", "import { useTranslations } from 'next-intl';\nimport { getTranslations } from 'next-intl/server';");
  }
  
  const generateMetadataBlock = `
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: '${namespace}' });

  return {
    title: t('title') + ' | ZEENVARO',
  };
}
`;

  // Insert before the default export
  content = content.replace('export default function', generateMetadataBlock + '\nexport default function');
  
  fs.writeFileSync(full, content);
  console.log('Updated metadata for ' + relPath);
}

updateMetadata('about/page.tsx', 'about');
updateMetadata('contact/page.tsx', 'contact_info');
updateMetadata('blog/page.tsx', 'blog');
updateMetadata('shipping/page.tsx', 'legal.shipping');
updateMetadata('returns/page.tsx', 'legal.returns');
updateMetadata('privacy-policy/page.tsx', 'legal.privacy');
updateMetadata('terms/page.tsx', 'legal.terms');
updateMetadata('data-deletion/page.tsx', 'legal.data_deletion');