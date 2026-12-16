import {scatter} from './debris-layout.mjs';
self.onmessage=({data})=>self.postMessage(scatter(data.seed,data.zones,data.count,data.colliders));
