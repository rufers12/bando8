import {lazy, Suspense, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Grid} from '@astryxdesign/core/Grid';
import {Layout, LayoutHeader, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import sheet from './data/sheet.json';
import extras from './data/extras.json';
import {materialDetails} from './materials.mjs';

type Material = (typeof sheet.items)[number];
type MaterialLink = {label: string; url: string; kind: string};
type Photo = {filename: string; sourceUrl: string; caption?: string};
type Details = {status: string; note: string; links: MaterialLink[]; photo?: Photo};
const rooms = [...new Set(sheet.items.map(item => item.room))];
const FloorPlan = lazy(() => import('./FloorPlan'));
const allRooms = '전체';
const viewTitles = {materials: '공간별 자재 보드', plan: '도면과 공간 사진'};
const detailFor = (item: Material): Details | undefined => materialDetails(item, extras);

function safeUrl(value?: string | null) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function sourceLink(item: Material) {
  const url = safeUrl(item.url);
  if (!url) return null;
  const isSearch = url.hostname === 'search.shopping.naver.com';
  return {label: isSearch ? '제품 검색' : '판매처 보기', url: url.href};
}

function ExternalLink({label, url}: {label: string; url: string}) {
  const safe = safeUrl(url);
  if (!safe) return null;
  return <Button label={label} variant="ghost" size="sm" href={safe.href} target="_blank" rel="noopener noreferrer" />;
}

function ProductPhoto({item, photo, eager = false}: {item: Material; photo?: Photo; eager?: boolean}) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className={'material-photo' + (item.id === 'rooms-wallpaper' || item.id === 'rooms-floor' ? ' is-texture' : '')}>
      {photo && !failed ? (
        <img src={import.meta.env.BASE_URL + 'materials/' + photo.filename} alt={photo.caption || item.name} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
      ) : (
        <figcaption>제품 사진 준비 중</figcaption>
      )}
    </figure>
  );
}

function MaterialCard({item, onOpen}: {item: Material; onOpen: () => void}) {
  const extra = detailFor(item);
  const search = sourceLink(item);
  return (
    <Card padding={0} height="100%">
      <section className="material-card">
        <ProductPhoto item={item} photo={extra?.photo} />
        <article className="material-body">
          {/* 제품명 버튼이 카드 전체를 덮어(CSS ::after) 카드 어디를 눌러도 상세가 열린다 */}
          <h3><button className="material-open" type="button" onClick={onOpen}>{item.name}</button></h3>
          <p className="material-spec">{item.spec}</p>
          {search && <footer className="material-actions"><ExternalLink {...search} /></footer>}
        </article>
      </section>
    </Card>
  );
}

function MaterialDialog({item, onClose}: {item: Material; onClose: () => void}) {
  const extra = detailFor(item);
  const original = sourceLink(item);
  const links = extra?.links ?? [];
  return (
    <Dialog isOpen width="42rem" maxHeight="88dvh" onOpenChange={open => { if (!open) onClose(); }}>
      <Layout
        header={<DialogHeader title={item.name} subtitle={item.room} onOpenChange={open => { if (!open) onClose(); }} />}
        content={
          <LayoutContent padding={4} isScrollable>
            <VStack gap={4}>
              <ProductPhoto item={item} photo={extra?.photo} eager />
              <header>
                <p className="material-status">{extra?.status ?? item.procurement}</p>
                <h3>{item.spec}</h3>
              </header>
              <section>
                <p className="material-meta">{item.quantity} · {item.procurement}</p>
              </section>
              <section>
                <h4>자재 메모</h4>
                <p className="material-spec">{item.note.replace(/^상단 갤러리 \d+번\s*\((.*)\)$/, '$1')}</p>
                {extra?.note && <p className="detail-note">{extra.note}</p>}
              </section>
              {(['official', 'seller', 'reference'] as const).map(kind => {
                const group = links.filter(link => link.kind === kind);
                if (!group.length) return null;
                return (
                  <section key={kind}>
                    <h4>{{official: '제품 정보', seller: '판매처 보기', reference: '후보·참고 자료'}[kind]}</h4>
                    <HStack gap={1} wrap="wrap">
                      {group.map(link => <ExternalLink key={link.url} {...link} />)}
                    </HStack>
                  </section>
                );
              })}
              <HStack gap={1} wrap="wrap">
                {original && <ExternalLink {...original} />}
                {extra?.photo && <ExternalLink label="제품 사진 출처" url={extra.photo.sourceUrl} />}
              </HStack>
            </VStack>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}

export default function App() {
  const [view, setView] = useState<keyof typeof viewTitles>(location.hash === '#plan' ? 'plan' : 'materials');
  const [space, setSpace] = useState('거실');
  function showView(next: keyof typeof viewTitles) {
    setView(next);
    history.replaceState(null, '', location.pathname + location.search + (next === 'plan' ? '#plan' : ''));
  }
  const [room, setRoom] = useState(allRooms);
  const [selected, setSelected] = useState<Material | null>(null);
  const scoped = room === allRooms ? sheet.items : sheet.items.filter(item => item.room === room);
  const activeRooms = rooms.filter(name => room === allRooms || name === room);

  return (
    <Layout
      header={
        <LayoutHeader padding={0} hasDivider>
          <section className="masthead shell">
            <p className="wordmark">반도8차</p>
            <ToggleButtonGroup label="화면 선택" value={view} onChange={value => {
              if (value === 'materials' || value === 'plan') showView(value);
            }}>
              <ToggleButton label="자재 보기" value="materials" />
              <ToggleButton label="도면·사진" value="plan" />
            </ToggleButtonGroup>
          </section>
        </LayoutHeader>
      }
      content={
        <LayoutContent key={view} padding={0}>
          <section className="shell page" data-view={view}>
            <VStack gap={6}>
              <header className="intro">
                <p className="material-status">반도8차 인테리어</p>
                <h1>{viewTitles[view]}</h1>
              </header>
              {view === 'plan' ? (
                <Suspense fallback={<p role="status">도면 불러오는 중…</p>}>
                  <FloorPlan space={space} onSpace={setSpace} onMaterials={name => {
                    setRoom(name);
                    showView('materials');
                  }} />
                </Suspense>
              ) : <>
              <VStack gap={4}>
                <ToggleButtonGroup label="공간 필터" value={room} onChange={value => { if (value) setRoom(value); }}>
                  <HStack gap={1} wrap="wrap" vAlign="center">
                    {[allRooms, ...rooms].map(name => <ToggleButton key={name} label={name} value={name} />)}
                  </HStack>
                </ToggleButtonGroup>
              </VStack>
                <VStack gap={6}>
                  <p className="material-meta" role="status">자재 {scoped.length}개</p>
                  {activeRooms.map(name => {
                    const group = scoped.filter(item => item.room === name);
                    if (!group.length) return null;
                    return (
                      <section key={name} aria-label={name}>
                        <header className="room-heading">
                          <h2>{name}</h2>
                        </header>
                        <Grid columns={{minWidth: 240, max: 4}} gap={4}>
                          {group.map(item => <MaterialCard key={item.id} item={item} onOpen={() => setSelected(item)} />)}
                        </Grid>
                      </section>
                    );
                  })}
                </VStack>
              <footer className="site-footer">
                <p>데이터 반영일 {sheet.asOf} · 실측 전 현재 기준이며 변경될 수 있습니다</p>
                <ExternalLink label="원본 스프레드시트" url={sheet.sourceUrl} />
              </footer>
              </>}
            </VStack>
          </section>
          {selected && <MaterialDialog key={selected.id} item={selected} onClose={() => setSelected(null)} />}
        </LayoutContent>
      }
    />
  );
}
