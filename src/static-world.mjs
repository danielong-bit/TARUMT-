// These containers hold campus geometry in a fixed world coordinate frame;
// a moving child must not make its parent's *local* identity matrix dirty on
// every render. Keep matrixWorldAutoUpdate enabled: dynamic descendants,
// newly attached actors and gate hinges still propagate their own matrices.
export function freezeContainerMatrices(scene,containers){
 for(const node of [scene,...containers]){
  node.updateMatrix();
  node.matrixAutoUpdate=false;
 }
 scene.updateMatrixWorld(true);
}
