import React from 'react';
import {AbsoluteFill, Audio, Img, Composition, staticFile, useCurrentFrame, interpolate, spring} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {buildMixcutData, mixcutDefaults} from './mixcut-data.js';

const defaultStyleTokens = mixcutDefaults.styleTokens;

const kenBurnsStyle = ({frame, duration, motion = 0, zoomRange = [1, 1.08]}) => {
  const [fromScale, toScale] = zoomRange;
  const progress = interpolate(frame, [0, Math.max(1, duration - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = fromScale + (toScale - fromScale) * progress;
  const xPatterns = [-20, 20, -12, 16];
  const yPatterns = [-26, -10, 14, 22];
  const driftX = interpolate(progress, [0, 1], [0, xPatterns[motion % xPatterns.length]]);
  const driftY = interpolate(progress, [0, 1], [0, yPatterns[motion % yPatterns.length]]);
  return {
    transform: `translate(${driftX}px, ${driftY}px) scale(${scale})`,
  };
};

const TitleCard = ({title, coverNote, coverImage, styleTokens}) => {
  const frame = useCurrentFrame();
  const pop = spring({
    fps: mixcutDefaults.fps,
    frame,
    config: {damping: 18, stiffness: 120, mass: 0.9},
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: styleTokens.palette.bg,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        padding: '118px 72px 72px 72px',
        overflow: 'hidden',
      }}
    >
      {coverImage ? (
        <>
          <Img
            src={staticFile(coverImage)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${(styleTokens.motion.titleZoomBase || 1.05) + pop * (styleTokens.motion.titleZoomPop || 0.02)})`,
              filter: 'brightness(0.62) saturate(1)',
            }}
          />
          <AbsoluteFill
            style={{
              background: `linear-gradient(180deg, ${styleTokens.palette.titleOverlayTop} 0%, rgba(10,13,20,0.18) 35%, ${styleTokens.palette.titleOverlayBottom} 100%)`,
            }}
          />
        </>
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at top, ${styleTokens.palette.accentSoft}33 0%, rgba(5,7,11,0) 42%)`,
        }}
      />
      <div
        style={{
          width: '100%',
          maxWidth: 620,
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: 18,
          alignItems: 'start',
          opacity: interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'}),
          transform: `translateY(${18 - pop * 18}px) scale(${0.96 + pop * 0.04})`,
        }}
      >
        <div
          style={{
            fontSize: 20,
            letterSpacing: styleTokens.title.letterSpacing,
            fontWeight: 700,
            color: styleTokens.palette.eyebrow,
          }}
        >
          {styleTokens.title.eyebrow}
        </div>
        <div
          style={{
            maxWidth: 620,
            fontSize: styleTokens.title.size,
            lineHeight: 1.1,
            fontWeight: styleTokens.title.weight,
            color: styleTokens.palette.text,
            whiteSpace: 'pre-wrap',
          }}
        >
          {title}
        </div>
        {coverNote ? (
          <div
            style={{
              maxWidth: 520,
              background: styleTokens.palette.coverNotePanel,
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 28,
              padding: '16px 20px',
              fontSize: styleTokens.title.coverNoteSize,
              lineHeight: 1.5,
              color: styleTokens.palette.text,
              fontWeight: 600,
              whiteSpace: 'pre-wrap',
              backdropFilter: 'blur(10px)',
            }}
          >
            {coverNote}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const ImageCard = ({item, durationInFrames, styleTokens}) => {
  const frame = useCurrentFrame();
  const style = kenBurnsStyle({
    frame,
    duration: durationInFrames,
    motion: item.motion,
    zoomRange: item.variant === 'focus' ? styleTokens.motion.focusZoom : styleTokens.motion.galleryZoom,
  });
  const showCaption = Boolean(item.caption) && item.variant === 'focus';
  const captionOpacity = interpolate(frame, [6, 18, durationInFrames - 16, durationInFrames - 4], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const captionRise = interpolate(frame, [0, 18], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: styleTokens.palette.bg, overflow: 'hidden'}}>
      <Img
        src={staticFile(item.path)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          ...style,
        }}
      />
      <AbsoluteFill
        style={{
          background: item.variant === 'focus' ? styleTokens.palette.imageOverlayFocus : styleTokens.palette.imageOverlayGallery,
        }}
      />
      {showCaption ? (
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            bottom: 58,
            display: 'flex',
            justifyContent: 'center',
            opacity: captionOpacity,
            transform: `translateY(${captionRise}px)`,
          }}
        >
          <div
            style={{
              maxWidth: 780,
              background: styleTokens.palette.captionPanel,
              borderRadius: styleTokens.caption.radius,
              padding: `${styleTokens.caption.paddingY}px ${styleTokens.caption.paddingX}px`,
              color: styleTokens.palette.text,
              fontSize: styleTokens.caption.textSize,
              lineHeight: 1.35,
              fontWeight: styleTokens.caption.weight,
              textAlign: 'center',
              letterSpacing: '0.01em',
              boxShadow: '0 16px 40px rgba(0,0,0,0.24)',
              border: '1px solid rgba(255,255,255,0.10)',
              backdropFilter: 'blur(10px)',
            }}
          >
            {item.caption}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const OutroCard = ({text, styleTokens, outroFrames}) => {
  const frame = useCurrentFrame();
  const fadeInEnd = Math.max(3, Math.floor(outroFrames * 0.38));
  const fadeOutStart = Math.max(fadeInEnd + 1, Math.floor(outroFrames * 0.72));
  const opacity = interpolate(frame, [0, fadeInEnd, fadeOutStart, outroFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const drift = interpolate(frame, [0, outroFrames], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: styleTokens.palette.outroBg,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 88,
      }}
    >
      <div
        style={{
          maxWidth: 860,
          textAlign: 'center',
          opacity,
          transform: `translateY(${drift}px)`,
        }}
      >
        <div style={{fontSize: 24, letterSpacing: '0.18em', color: styleTokens.palette.eyebrow, fontWeight: 700}}>{styleTokens.outro.eyebrow}</div>
        <div
          style={{
            marginTop: 22,
            fontSize: styleTokens.outro.titleSize,
            lineHeight: 1.4,
            fontWeight: 800,
            color: styleTokens.palette.text,
            whiteSpace: 'pre-wrap',
          }}
        >
          {text}
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: styleTokens.outro.bodySize,
            lineHeight: 1.5,
            color: styleTokens.palette.muted,
            fontWeight: 500,
          }}
        >
          {styleTokens.outro.bodyText}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MixcutVideo = ({data}) => {
  const payload = buildMixcutData(data);
  const styleTokens = payload.styleTokens || defaultStyleTokens;

  return (
    <AbsoluteFill style={{backgroundColor: styleTokens.palette.bg}}>
      {payload.bgm ? (
        <Audio
          src={staticFile(payload.bgm)}
          volume={(frame) => {
            const fadeInFrames = 18;
            const fadeOutFrames = 26;
            const attack = interpolate(frame, [0, fadeInFrames], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const release = interpolate(
              frame,
              [payload.durationInFrames - fadeOutFrames, payload.durationInFrames],
              [1, 0],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              },
            );
            const swell = interpolate(frame, [0, payload.durationInFrames * 0.45, payload.durationInFrames], [0.85, 1, 0.92], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return 1.35 * attack * release * swell;
          }}
        />
      ) : null}
      <TransitionSeries>
        {payload.title ? (
          <>
            <TransitionSeries.Sequence durationInFrames={payload.titleDurationFrames}>
              <TitleCard title={payload.title} coverNote={payload.coverNote} coverImage={payload.coverImage} styleTokens={styleTokens} />
            </TransitionSeries.Sequence>
            <TransitionSeries.Transition
              timing={linearTiming({durationInFrames: payload.transitionFrames})}
              presentation={fade({shouldFadeOutExitingScene: true})}
            />
          </>
        ) : null}
        {payload.images.map((item, index) => {
          const isLast = index === payload.images.length - 1;
          return (
            <React.Fragment key={item.path}>
              <TransitionSeries.Sequence durationInFrames={item.durationFrames}>
                <ImageCard item={item} durationInFrames={item.durationFrames} styleTokens={styleTokens} />
              </TransitionSeries.Sequence>
              <TransitionSeries.Transition
                timing={linearTiming({durationInFrames: payload.transitionFrames})}
                presentation={fade({shouldFadeOutExitingScene: true})}
              />
              {isLast ? (
                <TransitionSeries.Sequence durationInFrames={payload.outroDurationFrames}>
                  <OutroCard
                    text={payload.outroText || '这一岁的温柔与欢喜，都被我们认真收藏。'}
                    styleTokens={styleTokens}
                    outroFrames={payload.outroDurationFrames}
                  />
                </TransitionSeries.Sequence>
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

export const MixcutComposition = () => {
  const data = buildMixcutData({
    images: [{fileName: 'placeholder', path: 'assets/bootstrap.jpg'}],
  });

  return (
    <Composition
      id="MixcutPreview"
      component={MixcutVideo}
      defaultProps={{data}}
      durationInFrames={data.durationInFrames}
      fps={data.fps}
      width={data.width}
      height={data.height}
      calculateMetadata={({props}) => {
        const computed = buildMixcutData(props.data || {});
        return {
          durationInFrames: computed.durationInFrames,
          width: computed.width,
          height: computed.height,
          fps: computed.fps,
          props: {
            data: computed,
          },
        };
      }}
    />
  );
};
