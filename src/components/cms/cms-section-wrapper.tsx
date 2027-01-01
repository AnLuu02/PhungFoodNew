import { cmsStyleSchema, type CmsStyle } from '~/shared';
import { CMS_CONTAINER_CLASS, CMS_PADDING_Y_CLASS } from '~/shared/constants/cms-style-maps';

export function CmsSectionWrapper({ style, children }: { style?: unknown; children: React.ReactNode }) {
  const parsed: CmsStyle = cmsStyleSchema.parse(style ?? {});

  const inlineStyle: React.CSSProperties = parsed.useGlobalTheme
    ? {}
    : {
        backgroundColor: parsed.backgroundColor,
        color: parsed.textColor
      };

  return (
    <section style={inlineStyle} className={`${CMS_PADDING_Y_CLASS[parsed.paddingY]} transition-colors`}>
      <div className={CMS_CONTAINER_CLASS[parsed.containerWidth]}>{children}</div>
    </section>
  );
}
