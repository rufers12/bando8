import {useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import {HStack} from '@astryxdesign/core/Stack';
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

function RoomMap({space, onSpace, model = false, turn = 0}: Pick<Props, 'space' | 'onSpace'> & {model?: boolean; turn?: number}) {
  const view = camera(turn);
  return (
    <figure data-turn={turn} className={'plan-canvas' + (model ? ' is-model' : '') + (model && turn % 2 ? ' is-side' : '')}>
      {model ? <ApartmentModel view={view} /> :
        <img {...drawing} width={plan.width} height={plan.height} draggable={false} />}
      <ul className="plan-labels" role="list" aria-label="도면에 표시된 공간">
        {plan.spaces.map(({name, x, y, width, height}) => (
          <li className="plan-shape" key={name} data-space={name} style={model ? view.label(x,y) : {
            left: x / plan.width * 100 + '%', top: y / plan.height * 100 + '%',
            width: width / plan.width * 100 + '%', height: height / plan.height * 100 + '%',
          }}>
            <button type="button" aria-label={name} aria-current={name === space}
              onClick={() => onSpace(name)}>
              <strong data-short={name.replace('안방 드레스룸', '드레스룸').replace('작은방 ', '방').replace(' ', '')}>{name}</strong>
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function FloorPlan({space, onSpace, onMaterials}: Props) {
  const [model, setModel] = useState(false);
  const [turn, setTurn] = useState(0);
  const [zoom, setZoom] = useState<'drawing' | 'photo' | null>(null);
  const [compact, setCompact] = useState(false);
  const preview = useRef<HTMLButtonElement>(null);
  function selectRoom(name: string) {
    const bounds = preview.current?.getBoundingClientRect();
    if (!compact && bounds && bounds.bottom > window.innerHeight) setCompact(true);
    onSpace(name);
    setZoom(null);
  }
  function closeZoom(open: boolean) {
    if (!open) setZoom(null);
  }
  const index = photos.findIndex(photo => photo.caption === space);
  const photo = photos[index];
  function moveBy(step: number) {
    selectRoom(photos[(index + step + photos.length) % photos.length].caption);
  }
  const group = ['거실', '안방', '작은방 1', '작은방 2'].includes(space) ? '거실 및 각 방'
    : ['주방', '거실 욕실', '안방 욕실'].includes(space) ? space : null;
  return (
    <>
      <section className={'tour' + (compact ? ' is-compact' : '')}>
        <section className="tour-map" aria-label="공간 선택">
          {compact ? (
            <Button label={model ? '입체 배치도 열기' : '평면도 열기'} variant="secondary" size="sm" onClick={() => setCompact(false)} />
          ) : (
            <>
              <section className="map-actions" aria-label="도면 설정">
                <ToggleButtonGroup label="도면 형식" value={model ? 'model' : 'flat'} onChange={value => {
                  if (value) setModel(value === 'model');
                }}>
                  <ToggleButton label="평면도" value="flat" />
                  <ToggleButton label="입체 배치도" value="model" />
                </ToggleButtonGroup>
                {model ? <Button label="↻ 90° 회전" size="sm" variant="ghost" onClick={() => setTurn((turn + 1) % 4)} />
                  : <Button label="도면 확대" size="sm" variant="ghost" onClick={() => setZoom('drawing')} />}
              </section>
              <RoomMap space={space} onSpace={selectRoom} model={model} turn={turn} />
            </>
          )}
          <header className="photo-controls">
            <HStack gap={2} vAlign="center">
              <h1 aria-live="polite">{space}</h1>
              {group && <Button label="자재 보기" size="sm" variant="secondary" onClick={() => onMaterials(group)} />}
            </HStack>
            <HStack gap={1} vAlign="center">
              <Button label="이전" size="sm" variant="ghost" onClick={() => moveBy(-1)} />
              <p className="material-meta">{index + 1} / {photos.length}</p>
              <Button label="다음" size="sm" variant="ghost" onClick={() => moveBy(1)} />
            </HStack>
          </header>
        </section>
        <button ref={preview} className="tour-photo" type="button" onClick={() => setZoom('photo')} aria-label={space + ' 사진 확대'} aria-haspopup="dialog">
          <img src={photo.src} alt={photo.alt} width="1672" height="941" />
        </button>
      </section>
      {zoom === 'drawing' && (
        <Dialog isOpen width="min(96rem, 125dvh)" maxHeight="96dvh" onOpenChange={closeZoom}>
          <DialogHeader title="평면도" onOpenChange={closeZoom} />
          <section className="expanded-plan">
            <RoomMap space={space} onSpace={selectRoom} />
          </section>
        </Dialog>
      )}
      {zoom === 'photo' && <Lightbox isOpen onOpenChange={closeZoom} media={photos} hasZoom index={index}
        onIndexChange={i => onSpace(photos[i].caption)} />}
    </>
  );
}
