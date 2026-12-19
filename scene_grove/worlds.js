/* Grove Quest worlds: 20 looks that rotate post by post. Same hero, same game HUD, different world.
 * Keys: sky0/sky1 (start/end light), night, far (mountains), mid, hillsFar/hillsNear [top,bottom,rim],
 * farTrees, farProps, nearTrees, ground [top,mid,bottom], path, items, flowers, fg, particles, feature,
 * hat, scarf, card [3 gradient stops], border. */
window.GROVE_WORLDS = (() => {
  const S = (top, mid, hor, sun, haze) => ({ top, mid, hor, sun, haze });
  const DAY0 = S('#4FA7E3', '#9AD8F2', '#FFE9B8', '#FFF4C8', '#CFEFF2');
  const GOLD = S('#5677C8', '#F5A98C', '#FFC067', '#FFD88A', '#F3C9B2');
  const NIGHT = S('#0B1638', '#1F2F6B', '#3E4F8F', '#F4F1DA', '#46578F');
  const FL = ['#FF6FA3', '#FFFFFF', '#FFD84D', '#B99CFF', '#FF8A4C', '#6FD3FF'];
  const base = {
    sky0: DAY0, sky1: GOLD, night: false,
    far: { c: '#9DBEDD', snow: true, amp: 380 }, mid: { c: '#6FA88E', show: true },
    hillsFar: ['#7FC08A', '#4E9A62', 'rgba(220,255,200,.55)'], farTrees: 'pine', farProps: ['windmill', 'waterfall'],
    hillsNear: ['#6CC35A', '#3F9A44', 'rgba(235,255,200,.7)'], nearTrees: ['green', 'deep', 'lime', 'blossom', 'autumn'],
    ground: ['#8FDB5C', '#5DBB45', '#2F8A3A'], path: 'dirt', items: 'flowers', flowers: FL, fg: ['#1E6B2E', '#2A7F36'],
    particles: ['pollen', 'leaves'], feature: null, hat: null, scarf: '#F2581E',
    card: ['#1f8a4c', '#126b3b', '#0c4f2c'], border: '#FFD84D', clouds: true, butterflies: true,
  };
  const W = {
    meadow: {},
    sakura: {
      sky0: S('#6FB6EA', '#CFE6F7', '#FFE3EC', '#FFF6E8', '#F2DDEA'), sky1: S('#7C8FD6', '#F7C2CF', '#FFD2B8', '#FFE2BE', '#F3D0DA'),
      far: { c: '#B9C4E6', snow: true, amp: 360 }, mid: { c: '#9DB3C9', show: true }, farProps: ['torii', 'stonelantern'],
      nearTrees: ['blossom', 'blossom', 'green', 'blossomwhite'], hillsNear: ['#86CF6E', '#4FA04F', 'rgba(255,230,240,.8)'],
      particles: ['petals', 'pollen'], hat: 'crown', card: ['#C2457A', '#9E2E62', '#76204A'], flowers: ['#FFB2CB', '#FFFFFF', '#FF6FA3', '#FFD84D'],
    },
    autumn: {
      sky0: S('#5FA6D9', '#B5D8EA', '#FFE0B0', '#FFF1C8', '#E8D9C2'), sky1: S('#5A6FB8', '#F3A57E', '#FFB35C', '#FFD08A', '#EBC0A2'),
      hillsFar: ['#C9A55A', '#9A7A3A', 'rgba(255,230,180,.6)'], hillsNear: ['#B9B04A', '#8A8A2E', 'rgba(255,240,180,.7)'],
      nearTrees: ['autumn', 'red', 'autumn', 'lime'], farTrees: 'round', farProps: ['cabin', 'windmill'],
      ground: ['#C8C25A', '#9FA040', '#6E7A2A'], fg: ['#6B5A1E', '#8A6A22'], particles: ['leaves', 'leaves', 'pollen'],
      flowers: ['#FF8A4C', '#FFD84D', '#E8453C', '#FFFFFF'], items: 'autumn', scarf: '#2E7DD1', card: ['#C25A1E', '#9A4210', '#6E2E08'],
    },
    beach: {
      sky0: S('#2FA3E6', '#8ED8F6', '#E8FBFF', '#FFFBE6', '#D6F4FA'), sky1: S('#4C7FD0', '#F6B394', '#FFD28A', '#FFE3A8', '#F6D9C6'),
      far: { c: '#8FC3D8', snow: false, amp: 160 }, mid: { show: false }, feature: 'sea', farTrees: 'none', farProps: ['lighthouse'], nearBase: 1405, nearAmp: 45,
      hillsFar: null, hillsNear: ['#F5DFA6', '#E5C27E', 'rgba(255,250,230,.9)'], nearTrees: ['palm', 'palm', 'palm'],
      ground: ['#F7E3AE', '#EFD08E', '#E2B970'], path: 'planks', items: 'shells', fg: ['#B9A25A', '#9DB04A'],
      particles: ['sparkles', 'pollen'], hat: 'straw', scarf: '#1CB0F6', card: ['#1C9CC8', '#0E7AA6', '#095A7E'], butterflies: false,
    },
    snow: {
      sky0: S('#6FA8E0', '#C6E2F5', '#F2F8FF', '#FFFFFF', '#E3EEF8'), sky1: S('#5E74C2', '#D9B9D9', '#FFD6C2', '#FFE8D0', '#E8DCE8'),
      far: { c: '#B7CBE6', snow: true, amp: 420 }, mid: { c: '#A9BFD8', show: true }, farTrees: 'snowpine', farProps: ['cabin'],
      hillsFar: ['#EAF3FB', '#C9DCEE', 'rgba(255,255,255,.95)'], hillsNear: ['#F4F9FE', '#D6E5F2', 'rgba(255,255,255,1)'],
      nearTrees: ['snowpine', 'snowpine', 'snowpine2'], ground: ['#F6FBFF', '#E3EEF8', '#C9DCEE'], path: 'snow', items: 'snow',
      fg: ['#C9DCEE', '#E3EEF8'], particles: ['snow', 'snow'], hat: 'beanie', scarf: '#E8453C', card: ['#3A6FC4', '#2A55A0', '#1C3D78'], butterflies: false,
    },
    lavender: {
      sky0: S('#7DA8E8', '#D6D2F4', '#FFE6E0', '#FFF6E6', '#E6DDF2'), sky1: S('#6A6FC8', '#E5A9C8', '#FFC59A', '#FFDDB0', '#E9C8DC'),
      far: { c: '#B4B4E0', snow: true, amp: 330 }, mid: { c: '#9A9ACB', show: true }, farTrees: 'round', farProps: ['windmill', 'cabin'],
      hillsFar: ['#9C8FD0', '#7A6BB8', 'rgba(240,230,255,.7)'], hillsNear: ['#8FC970', '#5FA052', 'rgba(240,255,220,.7)'],
      nearTrees: ['green', 'lime', 'deep'], items: 'lavender', ground: ['#9BD06E', '#6FB050', '#4A8A3A'],
      particles: ['pollen', 'petals'], hat: 'crown', card: ['#7A55C8', '#5E3EA8', '#442A80'],
    },
    sunflower: {
      sky0: S('#2E9BE6', '#86D2F5', '#FFF3C2', '#FFFBE0', '#D8F0EE'), sky1: S('#4F80D2', '#F7B07E', '#FFC860', '#FFE2A0', '#F4D2B0'),
      farProps: ['barn', 'windmill'], farTrees: 'round', hillsFar: ['#A9C860', '#7AA040', 'rgba(255,255,200,.6)'],
      nearTrees: ['green', 'lime', 'orchard'], items: 'sunflowers', ground: ['#A8D860', '#7DBB45', '#4E8A30'],
      particles: ['pollen', 'pollen'], hat: 'straw', card: ['#E09A12', '#C07A08', '#8E5A06'], border: '#FFFFFF',
    },
    bamboo: {
      sky0: S('#8CC2D8', '#CFE8E2', '#F4F6E4', '#FFFDF0', '#DDEDE4'), sky1: S('#6F8FBE', '#E3C0A8', '#FFD7A6', '#FFE6C0', '#E6D8C6'),
      far: { c: '#9DBFB8', snow: false, amp: 420 }, mid: { c: '#7FAF9A', show: true }, farTrees: 'bamboo', farProps: ['stonelantern', 'torii'],
      hillsFar: ['#7FBF86', '#4E9A62', 'rgba(230,255,220,.6)'], hillsNear: ['#6DBB62', '#3F9A4A', 'rgba(230,255,210,.7)'],
      nearTrees: ['bamboo', 'bamboo', 'deep'], feature: 'fog', particles: ['leaves', 'pollen'], items: 'fairy',
      card: ['#2E8A5A', '#1E6A44', '#124A30'],
    },
    nightglow: {
      sky0: NIGHT, sky1: S('#0E1A44', '#2A2F72', '#4A4A92', '#F6F2DC', '#4A5596'), night: true,
      far: { c: '#2E3E78', snow: true, amp: 360 }, mid: { c: '#26386A', show: true }, farTrees: 'pine', farProps: ['cabin', 'stonelantern'],
      hillsFar: ['#1F5A4E', '#163F3A', 'rgba(120,220,200,.35)'], hillsNear: ['#22684A', '#16483A', 'rgba(150,255,200,.4)'],
      nearTrees: ['nightdeep', 'nightdeep', 'mushroomteal'], ground: ['#2A7A50', '#1E5E40', '#123E2C'], path: 'stone', items: 'glow',
      fg: ['#0E3424', '#14402C'], particles: ['fireflies', 'sparkles'], card: ['#3B3F9E', '#2C2E80', '#1E1F5C'], clouds: false, butterflies: false,
    },
    desert: {
      sky0: S('#3F9FE0', '#9BD3EE', '#FFEBC0', '#FFF6D8', '#F2E2C8'), sky1: S('#6A6FC0', '#F49E7A', '#FFB058', '#FFD288', '#F2C4A0'),
      far: { c: '#D9A878', snow: false, amp: 300 }, mid: { c: '#C98E5E', show: true }, feature: 'dunes', farTrees: 'cactus', farProps: ['tent'],
      hillsFar: ['#F0C98A', '#DDAA66', 'rgba(255,240,200,.8)'], hillsNear: ['#F5D79C', '#E6BC78', 'rgba(255,245,215,.9)'],
      nearTrees: ['cactus', 'palm', 'cactus'], ground: ['#F6DDA2', '#EDC887', '#D9AD6A'], path: 'sand', items: 'desert',
      fg: ['#C9A35A', '#B08A40'], particles: ['dust', 'sparkles'], hat: 'straw', scarf: '#1CB0F6', card: ['#D0762E', '#AE5A1C', '#843E10'], butterflies: false,
    },
    mushroom: {
      sky0: S('#8AA8F0', '#D8C8F4', '#FFE2F0', '#FFF6F0', '#E8DAF2'), sky1: S('#7A6CD0', '#F0A8D0', '#FFC2A6', '#FFDCC0', '#EBC8E0'),
      far: { c: '#B8A8E0', snow: true, amp: 340 }, mid: { c: '#9C8CCB', show: true }, farTrees: 'round', farProps: ['hut', 'waterfall'],
      hillsFar: ['#86CFA0', '#5AAA7A', 'rgba(230,255,240,.6)'], nearTrees: ['mushroomred', 'mushroompurple', 'blossom', 'mushroomteal'],
      items: 'fairy', particles: ['sparkles', 'petals'], hat: 'crown', card: ['#B8479E', '#94307E', '#6C1F5C'],
    },
    jungle: {
      sky0: S('#4BA6D4', '#A8DCD8', '#EEF6D0', '#FFFBE0', '#CFEADC'), sky1: S('#4E7FC0', '#E3B98E', '#FFD08A', '#FFE4AA', '#E3D6B8'),
      far: { c: '#7FB4A0', snow: false, amp: 460 }, mid: { c: '#5E9C80', show: true }, farTrees: 'round', farProps: ['waterfall', 'waterfall'],
      hillsFar: ['#4FA868', '#2E7E48', 'rgba(200,255,200,.5)'], hillsNear: ['#3E9E4E', '#25763A', 'rgba(200,255,190,.6)'],
      nearTrees: ['jungle', 'palm', 'jungle', 'deep'], ground: ['#5CBB4E', '#3E9A3E', '#22702C'], fg: ['#0F4E22', '#1A6430'],
      feature: 'fog', particles: ['rain', 'pollen'], flowers: ['#FF5A8A', '#FFB13D', '#FFFFFF', '#E8453C'], card: ['#1E8A5A', '#126B44', '#0A4E30'],
    },
    lake: {
      sky0: S('#4F9FE0', '#A8D6F2', '#F4F2DC', '#FFFBE6', '#DCEEF2'), sky1: S('#5571C2', '#EAA6A0', '#FFC27A', '#FFDDA0', '#EFCFC4'),
      far: { c: '#97B6D8', snow: true, amp: 460 }, mid: { c: '#6F9AA8', show: true }, feature: 'lake', farTrees: 'pine', farProps: ['cabin'], nearBase: 1400, nearAmp: 55,
      hillsFar: null, nearTrees: ['deep', 'pine', 'green', 'birch'], particles: ['pollen', 'leaves'], scarf: '#E8453C',
      card: ['#2A7FB0', '#1C628E', '#12466A'],
    },
    tulips: {
      sky0: S('#3F9AE6', '#9CD2F4', '#FFF0DA', '#FFFBE8', '#DCEFF4'), sky1: S('#5876C8', '#F2A8A8', '#FFC48A', '#FFDFAE', '#F0CCC8'),
      far: { c: '#A9C2E0', snow: false, amp: 140 }, mid: { show: false }, farTrees: 'round', farProps: ['windmill', 'windmill', 'windmill'],
      hillsFar: ['#7FC56A', '#58A24E', 'rgba(230,255,210,.6)'], nearTrees: ['lime', 'green'], items: 'tulips',
      particles: ['petals', 'pollen'], hat: 'crown', card: ['#E0476A', '#BA2E52', '#8A1E3C'],
    },
    savanna: {
      sky0: S('#4E9AD8', '#AED6E8', '#FFE8B0', '#FFF4CC', '#EFE0C0'), sky1: S('#6A5EB0', '#F08A6A', '#FFA14A', '#FFC870', '#F0B890'),
      far: { c: '#C8A07A', snow: false, amp: 220 }, mid: { c: '#B08860', show: true }, farTrees: 'acacia', farProps: ['hut'],
      hillsFar: ['#D9B860', '#B89440', 'rgba(255,240,190,.6)'], hillsNear: ['#C9B652', '#A08E36', 'rgba(255,245,190,.7)'],
      nearTrees: ['acacia', 'acacia', 'autumn'], ground: ['#D6C25E', '#BBA445', '#8E7A2E'], items: 'tallgrass',
      fg: ['#8A6A1E', '#A88028'], particles: ['dust', 'pollen'], hat: 'straw', card: ['#C9841E', '#A26612', '#78480A'], butterflies: false,
    },
    aurora: {
      sky0: S('#071430', '#142C5C', '#2A5A7A', '#F2F6FF', '#2E4E78'), sky1: S('#0A1638', '#1C2E66', '#355E86', '#F2F6FF', '#36587E'), night: true,
      far: { c: '#2F4878', snow: true, amp: 110 }, mid: { show: false }, feature: 'aurora', farTrees: 'snowpine', farProps: ['cabin'],
      hillsFar: null, hillsNear: ['#DCE8F6', '#A6BCD8', 'rgba(255,255,255,.9)'],
      nearTrees: ['snowpine', 'snowpine2'], ground: ['#E6EEF8', '#C6D4E8', '#9EB2D0'], path: 'snow', items: 'snow',
      fg: ['#8EA6C8', '#A6BCD8'], particles: ['snow', 'sparkles'], hat: 'beanie', scarf: '#FFD84D', card: ['#2E5E9E', '#1E4680', '#12305C'],
      clouds: false, butterflies: false,
    },
    rainbow: {
      sky0: S('#3C9CEA', '#A6DAF8', '#F2FFF4', '#FFFFF0', '#DDF2F2'), sky1: S('#4E86D8', '#C4C6F0', '#FFE0C0', '#FFF0D0', '#E6E0EE'),
      far: { c: '#9DBEDD', snow: true, amp: 150 }, mid: { show: false }, feature: 'rainbow', farProps: ['windmill', 'waterfall'], particles: ['sparkles', 'pollen'], items: 'flowers',
      nearTrees: ['green', 'blossom', 'lime', 'orchard'], card: ['#3A6FE0', '#2A52C0', '#1C3A96'],
    },
    islands: {
      sky0: S('#5AA8F0', '#B6E0FA', '#FFF4E0', '#FFFBEA', '#E2F2FA'), sky1: S('#5C74CC', '#F0B4B4', '#FFCB90', '#FFE2B4', '#F2D4D0'),
      far: { c: '#B8D4F0', snow: true, amp: 120 }, mid: { show: false }, feature: 'islands', farTrees: 'round', farProps: ['waterfall'],
      nearTrees: ['blossom', 'green', 'deep', 'lime'], particles: ['sparkles', 'petals'], card: ['#1E8FB8', '#127098', '#0A5070'],
    },
    sunset: {
      sky0: S('#5E6FC8', '#F0A0B4', '#FFC08A', '#FFE0A0', '#EFBFC0'), sky1: S('#3E3A8E', '#E0708E', '#FF9A5A', '#FFC070', '#D890A0'),
      far: { c: '#9C7AB8', snow: false, amp: 360 }, mid: { c: '#7E5E9C', show: true }, farTrees: 'round', farProps: ['windmill', 'cabin'],
      hillsFar: ['#8A6AA8', '#6A4E8A', 'rgba(255,200,220,.5)'], hillsNear: ['#5E8A5A', '#3E6A44', 'rgba(255,210,180,.6)'],
      nearTrees: ['silhouette', 'silhouette', 'blossom'], ground: ['#6FAA52', '#4E8A42', '#2E6232'], particles: ['fireflies', 'pollen'],
      card: ['#C8486E', '#A23258', '#762040'],
    },
    orchard: {
      sky0: S('#46A0E6', '#A4D8F6', '#FFF2CC', '#FFFBE4', '#DDF0EC'), sky1: S('#5A7ACB', '#F3AE92', '#FFC678', '#FFDDA0', '#F2CFBC'),
      farProps: ['barn', 'windmill'], farTrees: 'round', nearTrees: ['orchard', 'green', 'orchard', 'blossomwhite'],
      items: 'clover', particles: ['petals', 'pollen'], hat: 'straw', card: ['#3E9A34', '#2C7A26', '#1E5A1A'],
    },
  };
  for (const k of Object.keys(W)) W[k] = { ...base, ...W[k], id: k };
  return W;
})();
