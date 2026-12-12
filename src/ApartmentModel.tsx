// 원본 도면의 이미지 좌표를 따라 그린 윤곽과 개구부. 높이는 배치를 보기 위한 모형 비율이다.
type Point = [number, number];
type Box = [number, number, number, number];
const outline: Point[] = [
  [206,202], [878,202], [878,314], [1025,314], [1025,350], [1180,350],
  [1180,418], [1312,418], [1312,862], [206,862],
];
const walls: Box[] = [
  [206,202,390,222], [458,202,486,222], [550,202,630,222], [722,202,878,222],
  [854,218,878,335], [822,314,880,335], [950,314,1025,335], [983,334,1025,350],
  [1020,350,1180,369], [1160,368,1180,418], [1140,418,1312,455], [1269,455,1312,862],
  [206,222,233,305], [206,384,233,530], [206,648,233,862],
  [233,840,265,862], [326,840,346,862], [473,835,554,862], [782,835,868,862],
  [996,835,1081,862], [1230,835,1269,862],
  [370,222,387,415], [335,404,378,417], [233,404,265,417],
  [465,222,483,278], [557,222,576,275], [380,339,576,355], [465,350,478,525],
  [560,355,576,529], [338,518,576,531], [234,518,265,531],
  [809,222,822,422], [821,412,841,424], [911,412,1020,424],
  [1010,355,1023,442], [1010,487,1023,525], [918,514,1143,526],
  [1132,390,1146,545], [1132,598,1146,611], [1107,604,1270,617],
  [233,752,346,773], [473,752,507,773], [330,772,345,840], [498,598,516,835],
  [821,603,856,651], [821,650,834,835], [822,813,868,835],
  [918,603,1045,617], [1032,616,1045,835],
];
const windows: Box[] = [
  [390,210,458,216], [486,210,550,216], [630,210,722,216], [880,320,950,326],
  [216,305,222,384], [216,530,222,648], [265,846,326,852], [346,846,473,852],
  [554,843,782,850], [868,843,996,850], [1081,843,1230,850],
];
const tiles: Box[] = [
  [380,215,568,348], [344,345,472,524], [230,763,500,850],
  [1140,451,1274,612], [1018,356,1137,520],
];
const counters: Box[] = [
  [575,222,808,260], [763,260,808,420], [670,374,763,420],
  // 안방 드레스룸 양쪽 수납장과 알파룸 ㄱ자 선반
  [234,234,264,404], [338,225,369,404], [822,336,982,365], [955,365,982,412],
];

// Rotate in the floor plane, then tilt it. Labels use the same projection as the mesh.
export function camera(turn: number) {
  const angle = (14 + turn * 90) * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle), tilt = .74;
  const project = (x: number, y: number) => [c*x - s*y, tilt*(s*x + c*y)];
  const points = outline.map(([x,y]) => project(x,y));
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys);
  const w = Math.max(...xs) - left, h = Math.max(...ys) - top;
  const width = Math.max(w + 72, (h + 125) * 1.5), height = width / 1.5;
  const dx = (width - w)/2 - left, dy = (height - h)/2 - top + 22;
  return {
    width, height, c, s, tilt,
    matrix: 'matrix(' + [c, tilt*s, -s, tilt*c, dx, dy].join(' ') + ')',
    label(x: number, y: number) {
      const [u,v] = project(x,y);
      return {left: (u + dx)/width*100 + '%', top: (v + dy - 12)/height*100 + '%'};
    },
  };
}

function rect([x,y,r,b]: Box) {
  return <rect key={[x,y,r,b].join()} x={x} y={y} width={r-x} height={b-y} />;
}

export default function ApartmentModel({view}: {view: ReturnType<typeof camera>}) {
  const {c,s,tilt} = view;
  const floor = outline.map(p => p.join()).join(' ');
  function blocks(boxes: Box[], rise: number, finish: string) {
    const dx = -s*rise/tilt, dy = -c*rise/tilt;
    return (
      <g className={finish}>
        {boxes.map(([x,y,r,b]) => {
          const u = s > 0 ? r : x, v = c > 0 ? b : y;
          return <g key={[x,y,r,b].join()}>
            <path className="side" d={`M${u} ${y}V${b}l${dx} ${dy}V${y+dy}Z`} />
            <path className="front" d={`M${x} ${v}H${r}l${dx} ${dy}H${x+dx}Z`} />
          </g>;
        })}
        <g transform={`translate(${dx} ${dy})`}>{boxes.map(rect)}</g>
      </g>
    );
  }
  return (
    <svg viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden="true" className="model">
      <defs>
        <pattern id="oak" patternUnits="userSpaceOnUse" width="144" height="36">
          <rect width="144" height="36" fill="var(--color-plan-oak)" />
          <path d="M0 0H144M0 18H144M36 0V18M108 18V36" stroke="currentColor" opacity=".13" />
        </pattern>
        <pattern id="tile" patternUnits="userSpaceOnUse" width="31" height="31">
          <rect width="31" height="31" fill="var(--color-plan-stone)" stroke="var(--color-background-surface)" />
        </pattern>
      </defs>
      <g transform={view.matrix}>
        <polygon points={floor} fill="currentColor" transform={`translate(${s*22} ${c*22})`} />
        <polygon points={floor} fill="url(#oak)" />
        <g fill="url(#tile)">{tiles.map(rect)}</g>
        <g className="wall-shadow">{walls.map(rect)}</g>
        {blocks(counters, 26, 'counter')}
        {blocks(windows, 40, 'glass')}
        {blocks(walls, 56, 'wall')}
      </g>
    </svg>
  );
}
