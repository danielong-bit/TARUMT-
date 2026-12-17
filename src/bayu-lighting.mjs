const bayuLights = [
 { position: [0, 3.339, 17.8], day: 26, dusk: 9.5 }, { position: [0, 3.339, 0.3], day: 33, dusk: 12.8 }, { position: [0, 3.409, -14.2], day: 28, dusk: 0 }
], bayuRadius = 13.5, bayuDecay = 1.76, bayuDayColor = 16774111, bayuDuskColor = 16760706;
function bakeDuskLights(T) {
 return bayuLights.filter((lamp) => lamp.dusk > 0).map((lamp) => [ ...lamp.position, ...new T.Color(bayuDuskColor).multiplyScalar(lamp.dusk).toArray(), bayuRadius, bayuDecay ]);
}
export { bakeDuskLights, bayuDayColor, bayuDecay, bayuDuskColor, bayuLights, bayuRadius };
