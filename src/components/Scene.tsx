import { memo } from 'react';

export type SceneKind = 'coast' | 'voyage' | 'night';
export const sceneSource = (kind: SceneKind) => `${import.meta.env.BASE_URL}assets/${kind}.webp`;
const stars = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37.7 + 11) % 100}%`, top: `${(i * 13.3 + 6) % 78}%`,
  animationDelay: `${(i * .47) % 5}s`, width: `${i % 4 === 0 ? 3 : 2}px`,
}));

export const Scene = memo(function Scene({ kind }: { kind: SceneKind }) {
  return <div className={`scenery scenery-${kind}`} aria-hidden="true">
    <img className="scene-art" src={sceneSource(kind)} alt="" decoding="async" />
    <div className="stars">{stars.map((style, i) => <i key={i} style={style} />)}</div>
    <div className="wave-layer wave-back"><svg viewBox="0 0 1440 240" preserveAspectRatio="none"><path d="M0 110Q180 15 360 110T720 110T1080 110T1440 110V240H0Z" /></svg></div>
    <div className="wave-layer wave-front"><svg viewBox="0 0 1440 240" preserveAspectRatio="none"><path d="M0 130Q180 45 360 130T720 130T1080 130T1440 130V240H0Z" /></svg></div>
  </div>;
});
