import assert from 'node:assert/strict';
import test from 'node:test';
import snapshot from '../src/data/sheet.json' with {type: 'json'};
import extras from '../src/data/extras.json' with {type: 'json'};
import {materialDetails} from '../src/materials.mjs';

test('견적과 미팅 후 결정할 품목을 제외하고 현재 자재만 표시한다', () => {
  assert.equal(snapshot.items.length, 25);
  assert.equal(new Set(snapshot.items.map(item => item.id)).size, 25);
  assert.equal(snapshot.items.filter(item => item.url).length, 24);
  assert.ok(!snapshot.items.some(item => ['rooms-film', 'kitchen-cabinets'].includes(item.id)));
  assert.match(snapshot.items.find(item => item.id === 'rooms-wallpaper').spec, /99126-1/);
  for (const item of snapshot.items) {
    assert.ok(!('price' in item));
    assert.ok(!('priceText' in item));
  }
  // 결정 반영 후 추가 정보가 '재확인 필요'로 숨겨지지 않아야 한다
  for (const item of snapshot.items) assert.equal(extras[item.id]?.sourceSpec, item.spec, item.id);
  const fan = snapshot.items.find(item => item.id === 'hall-fan');
  assert.match(fan.spec, /HV3-80X\(MD-N\)/);
  const floor = snapshot.items.find(item => item.id === 'rooms-floor');
  assert.equal(floor.name, '바닥재');
  assert.ok(!floor.spec.includes('걸레받이'));
  for (const id of ['hall-bidet', 'main-bidet']) {
    const bidet = snapshot.items.find(item => item.id === id);
    assert.match(bidet.spec, /노비타.*BD-C310A0.*측면/);
    assert.match(bidet.url, /BD-C310A0/);
    assert.equal(extras[id].photo.filename, 'novita-bd-c310a0.jpg');
  }
});

test('행 순서가 달라도 제품 정보가 유지되고 모델이 바뀌면 기존 링크를 숨긴다', () => {
  const product = snapshot.items.find(item => item.id === 'kitchen-faucet');
  assert.equal(materialDetails({...product, row: 30}, extras), extras[product.id]);
  assert.deepEqual(materialDetails({...product, spec: '새 모델'}, extras).links, []);
});
