import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import test from 'node:test';
import plan from '../src/data/floor-plan.json' with {type: 'json'};

test('도면의 10개 공간에 이름이 같은 사진이 한 장씩 연결된다', () => {
  const files = readdirSync(new URL('../public/rooms/', import.meta.url));
  const names = plan.spaces.map(({name}) => name.replace(/\s/g, '') + '.webp');
  assert.equal(new Set(names).size, 10);
  assert.deepEqual(files.sort(), names.sort());
});

test('화장대는 드레스룸 바로 아래 왼쪽 설비 위치에 표시된다', () => {
  const vanity = plan.spaces.find(room => room.name === '화장대');
  assert.ok(vanity.x > 234 && vanity.x < 264 && vanity.y > 412 && vanity.y < 483);
});

test('드레스룸은 좌측 상단에, 알파룸은 주방 오른쪽 ㄱ자 선반 안쪽에 표시된다', () => {
  const dressing = plan.spaces.find(room => room.name === '안방 드레스룸');
  const alpha = plan.spaces.find(room => room.name === '알파룸');
  assert.ok(dressing.x > 264 && dressing.x < 338 && dressing.y > 224 && dressing.y < 404);
  assert.ok(alpha.x > 822 && alpha.x < 955 && alpha.y > 365 && alpha.y < 412);
});
