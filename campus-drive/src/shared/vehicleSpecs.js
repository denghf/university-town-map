// length, width, height, wheelbase, tyre radius, bonnet line, shoulder at A-pillar,
// glass start / end, roof start / end, B-pillar. All distances in metres.
export const specs = [
  ['比亚迪 海豹', 'SEAL', 4.8, 1.875, 1.46, 2.92, 0.343, 0.71, 0.925, -1.39, 1.88, -0.38, 0.59, 0.17],
  ['特斯拉 Model Y', 'MODEL Y', 4.75, 1.921, 1.624, 2.89, 0.359, 0.79, 0.99, -1.45, 2.07, -0.44, 0.69, 0.12],
  ['宝马 325Li', '325 Li', 4.838, 1.827, 1.454, 2.961, 0.333, 0.785, 0.956, -1.16, 1.78, -0.38, 0.86, 0.235],
  ['奔驰 G 500', 'G 500', 4.875, 1.931, 1.978, 2.89, 0.391, 1.197, 1.24, -0.965, 2.155, -0.72, 2.011, 0.15],
  ['丰田 卡罗拉', 'COROLLA', 4.63, 1.775, 1.465, 2.7, 0.315, 0.764, 0.941, -1.28, 1.71, -0.418, 0.814, 0.16],
].map(([name, model, l, w, h, wb, r, hood, belt, A, D, R, S, B], id) => ({
  name,
  model,
  l,
  w,
  h,
  wb,
  r,
  hood,
  belt,
  A,
  D,
  R,
  S,
  B,
  id,
}))

export const shuttleTyreRadius = 0.273
