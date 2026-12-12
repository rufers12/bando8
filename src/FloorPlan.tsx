import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Lightbox} from '@astryxdesign/core/Lightbox';
import plan from './data/floor-plan.json';

const drawing = {src: import.meta.env.BASE_URL + 'plans/bando-73.png', alt: '반도 7·8차 73㎡ 평면도와 치수'};
const photos = plan.spaces.map(({name}) => ({
  src: import.meta.env.BASE_URL + 'rooms/' + name.replace(/\s/g, '') + '.webp',
  caption: name,
  alt: name + ' 내부를 영상으로 재구성한 이미지',
}));

type Props = {space: string; onSpace: (name: string) => void; onMaterials: (name: string) => void};

function RoomMap({space, onSpace}: Pick<Props, 'space' | 'onSpace'>) {
  return (
    <figure className="plan-canvas">
      <img {...drawing} width={plan.width} height={plan.height} draggable={false} />
      <ul className="plan-labels" role="list" aria-label="도면에 표시된 공간">
        {plan.spaces.map(({name, x, y, width, height}) => (
          <li className="plan-shape" key={name} style={{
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
  const [zoom, setZoom] = useState<'drawing' | 'photo' | null>(null);
  function closeZoom(open: boolean) {
    if (!open) setZoom(null);
  }
  const photo = photos.find(photo => photo.caption === space) ?? photos[0];
  const group = ['거실', '안방', '작은방 1', '작은방 2'].includes(space) ? '거실 및 각 방'
    : ['주방', '거실 욕실', '안방 욕실'].includes(space) ? space : null;
  return (
    <>
      <section className="tour">
        <section className="tour-map" aria-label="공간 선택">
          <header className="tour-bar">
            <h2>평면도</h2>
            <Button label="도면 확대" size="sm" variant="ghost" onClick={() => setZoom('drawing')} />
          </header>
          <RoomMap space={space} onSpace={onSpace} />
        </section>
        <section className="tour-preview" aria-label="공간 사진">
          <header className="tour-bar">
            <h1 aria-live="polite">{space}</h1>
            {group && <Button label="자재 보기" size="sm" variant="secondary" onClick={() => onMaterials(group)} />}
          </header>
          <button className="tour-photo" type="button" onClick={() => setZoom('photo')} aria-label={space + ' 사진 확대'} aria-haspopup="dialog">
            <img key={photo.src} src={photo.src} alt={photo.alt} width="1672" height="941" />
          </button>
        </section>
      </section>
      {zoom === 'drawing' && (
        <Dialog isOpen width="min(96rem, 125dvh)" maxHeight="96dvh" onOpenChange={closeZoom}>
          <DialogHeader title="평면도" onOpenChange={closeZoom} />
          <section className="expanded-plan">
            <RoomMap space={space} onSpace={name => { onSpace(name); setZoom(null); }} />
          </section>
        </Dialog>
      )}
      {zoom === 'photo' && <Lightbox isOpen onOpenChange={closeZoom} media={photo} hasZoom />}
    </>
  );
}
