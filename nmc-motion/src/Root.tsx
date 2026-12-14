import { DirectedVideo } from './sequences/DirectedVideo';
import { direct, editingDemo, promptDemo } from './timeline/direct';
import type { ComponentType } from 'react';
import { Composition, Folder } from 'remotion';
import { Ch3BriefShowcase } from './productions/ch3-brief-showcase/Ch3BriefShowcase';
import { AiEditingFullVideo } from './productions/ai-editing-full/AiEditingFullVideo';
import { FULL_VIDEO_FRAMES } from './productions/ai-editing-full/timeline';
import { AiEditingV3 } from './productions/ai-editing-v3/AiEditingV3';
import { RECORDING_FRAMES } from './productions/ai-editing-v3/timeline';
import {
  AiEditingDeckVideo,
  aiEditingDeckDefaults,
  aiEditingDeckSchema,
} from './productions/ai-editing-deck/AiEditingDeckVideo';
import { DECK_VIDEO_FRAMES } from './productions/ai-editing-deck/timeline';
import { resolveTemplateStyle, type CarrierId } from './lib/manifest';
import { VIDEO } from './lib/video';
import { TEMPLATE_REGISTRY } from './registry';
import { DEFAULT_STYLE_ID, STYLE_LIST } from './styles';
import { StyleProvider } from './styles/context';

const folders: Record<CarrierId, string> = {
  C1_fullscreen: 'C1-全屏讲解板',
  C2_overlay: 'C2-叠加图层',
  C3_pip: 'C3-画中画',
  C4_footage: 'C4-实拍素材',
  C5_device: 'C5-装置',
};

// 模块级稳定包装，避免每次 render 生成新组件类型导致 Remotion 重新挂载。
const styledTemplates = TEMPLATE_REGISTRY.map((entry) => {
  const styleId = resolveTemplateStyle(entry.manifest);
  const resolvedStyle = styleId === '*' ? DEFAULT_STYLE_ID : styleId;
  const Inner = entry.component as ComponentType<Record<string, unknown>>;
  const Wrapped: ComponentType<Record<string, unknown>> = (props) => (
    <StyleProvider style={resolvedStyle}>
      <Inner {...props} />
    </StyleProvider>
  );
  Wrapped.displayName = `Styled(${entry.manifest.id})`;
  return { entry, styleId, Wrapped };
});

type StyledEntry = (typeof styledTemplates)[number];

const renderCarrierFolders = (items: readonly StyledEntry[]) =>
  Object.entries(folders).map(([carrier, name]) => {
    const matching = items.filter(({ entry }) => entry.manifest.carrier === carrier);
    return (
      matching.length > 0 && (
        <Folder key={carrier} name={name}>
          {matching.map(({ entry: { manifest, schema, defaultProps, durationInFrames }, Wrapped }) => (
            <Composition
              key={manifest.id}
              id={manifest.id}
              component={Wrapped}
              schema={schema}
              defaultProps={defaultProps}
              {...VIDEO}
              durationInFrames={durationInFrames(defaultProps)}
              calculateMetadata={({ props }) => ({ durationInFrames: durationInFrames(props) })}
            />
          ))}
        </Folder>
      )
    );
  });

const sharedTemplates = styledTemplates.filter(({ styleId }) => styleId === '*');

export const RemotionRoot = () => (
  <>
    <Folder name="连续镜头">
      {Object.entries({ DirectedVideo: editingDemo, PromptSequence: promptDemo }).map(([id, shots]) => (
        <Composition
          key={id}
          id={id}
          component={DirectedVideo}
          {...VIDEO}
          defaultProps={{ shots }}
          durationInFrames={direct(shots).durationInFrames}
          calculateMetadata={({ props }) => ({
            durationInFrames: direct(props.shots, props.style).durationInFrames,
          })}
        />
      ))}
    </Folder>
    <Folder name="00-完整成片">
      <Composition id="AiEditingV3" component={AiEditingV3} {...VIDEO} durationInFrames={RECORDING_FRAMES} />
      <Composition id="Ch3BriefShowcase" component={Ch3BriefShowcase} {...VIDEO} durationInFrames={810} />
      <Composition id="AiEditingFullVideo" component={AiEditingFullVideo} {...VIDEO} durationInFrames={FULL_VIDEO_FRAMES} />
      <Composition
        id="AiEditingDeckVideo"
        component={AiEditingDeckVideo}
        schema={aiEditingDeckSchema}
        defaultProps={aiEditingDeckDefaults}
        {...VIDEO}
        durationInFrames={DECK_VIDEO_FRAMES}
      />
    </Folder>
    {STYLE_LIST.map((style) => {
      const entries = styledTemplates.filter(({ styleId }) => styleId === style.id);
      return (
        entries.length > 0 && (
          <Folder key={style.id} name={style.id}>
            {renderCarrierFolders(entries)}
          </Folder>
        )
      );
    })}
    {sharedTemplates.length > 0 && (
      <Folder name="通用模板">{renderCarrierFolders(sharedTemplates)}</Folder>
    )}
  </>
);
