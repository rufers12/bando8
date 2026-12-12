import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import plan from './data/floor-plan.json';
import ApartmentModel, {camera} from './ApartmentModel';

const drawing = {src: import.meta.env.BASE_URL + 'plans/bando-73.png', alt: '반도 7·8차 73㎡ 평면도와 치수'};
const photos = plan.spaces.map(({name}) => ({
  src: import.meta.env.BASE_URL + 'rooms/' + name.replace(/\s/g, '') + '.webp',
  caption: name,
  alt: name + ' 내부를 영상으로 재구성한 이미지',
}));

type Props = {space: string; onSpace: (name: string) => void; onMaterials: (name: string) => void};

export default function FloorPlan({space, onSpace, onMaterials}: Props) {
  const [model, setModel] = useState(true);
  const [turn, setTurn] = useState(0);
  const [zoom, setZoom] = useState<'drawing' | 'photo' | null>(null);
  const view = camera(turn);
  const index = photos.findIndex(photo => photo.caption === space);
  const photo = photos[index];
  const group = ['거실', '안방', '작은방 1', '작은방 2'].includes(space) ? '거실 및 각 방'
    : ['주방', '거실 욕실', '안방 욕실'].includes(space) ? space : null;
  return (
    <VStack gap={5}>
      <section className="tour">
        <section aria-label="공간 선택">
          <HStack hAlign="between" vAlign="center" gap={1}>
            <ToggleButtonGroup label="도면 형식" value={model ? 'model' : 'flat'} onChange={value => {
              if (value) setModel(value === 'model');
            }}>
              <ToggleButton label="3D 모형" value="model" />
              <ToggleButton label="평면도" value="flat" />
            </ToggleButtonGroup>
            {model ? <Button label="↻ 90° 회전" size="sm" variant="ghost" onClick={() => setTurn((turn + 1) % 4)} />
              : <Button label="도면 확대" size="sm" variant="ghost" onClick={() => setZoom('drawing')} />}
          </HStack>
          <figure className={'plan-canvas' + (model ? ' is-model' : '') + (model && turn % 2 ? ' is-side' : '')}>
            {model ? <ApartmentModel view={view} /> :
              <img {...drawing} width={plan.width} height={plan.height} draggable={false} />}
            <ul className="plan-labels" role="list" aria-label="도면에 표시된 공간">
              {plan.spaces.map(({name, x, y, width, height}, i) => (
                <li className="plan-shape" key={name} style={model ? view.label(x,y) : {
                  left: x / plan.width * 100 + '%', top: y / plan.height * 100 + '%',
                  width: width / plan.width * 100 + '%', height: height / plan.height * 100 + '%',
                }}>
                  <button type="button" aria-label={name} aria-pressed={name === space} onClick={() => onSpace(name)}>
                    <strong data-number={i+1}>{name}</strong>
                  </button>
                </li>
              ))}
            </ul>
          </figure>
          <p className="material-meta">{model ? '공간을 누르면 사진이 바뀝니다. 벽 높이와 배치는 참고용입니다.' : '공간을 누르면 사진이 바뀝니다.'}</p>
        </section>
        <section aria-label="선택한 공간 사진">
          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center">
              <h2 aria-live="polite">{space}</h2>
              <Button label="크게 보기" size="sm" variant="ghost" onClick={() => setZoom('photo')} />
            </HStack>
            <button className="tour-photo" type="button" onClick={() => setZoom('photo')} aria-label={space + ' 사진 확대'}>
              <img src={photo.src} alt={photo.alt} width="1672" height="941" />
            </button>
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <p className="material-meta">영상 기반 재구성 이미지</p>
              {group && <Button label={group + ' 자재 보기'} size="sm" variant="secondary" onClick={() => onMaterials(group)} />}
            </HStack>
          </VStack>
        </section>
      </section>
      <nav className="tour-strip" aria-label="공간 사진 목록">
        {photos.map(({src, caption}, i) => (
          <button key={caption} type="button" aria-pressed={caption === space} onClick={() => onSpace(caption)}>
            <img loading="lazy" src={src} alt="" width="1672" height="941" />
            <strong data-number={i+1}>{caption}</strong>
          </button>
        ))}
      </nav>
      {zoom === 'drawing' && <Lightbox isOpen onOpenChange={open => { if (!open) setZoom(null); }} media={drawing} hasZoom />}
      {zoom === 'photo' && <Lightbox isOpen onOpenChange={open => { if (!open) setZoom(null); }} media={photos} hasZoom index={index}
        onIndexChange={i => onSpace(photos[i].caption)} />}
    </VStack>
  );
}
