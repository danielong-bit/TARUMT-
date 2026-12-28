import {BufferGeometry,BufferAttribute} from 'three';

// Use the same indexed geometry as the fallback. Compute normals before
// separating the parking triangles so shared edges keep identical lighting.
export function prepareGroundAttributes(data){
 const g=new BufferGeometry();
 g.setAttribute('position',new BufferAttribute(data.position,3));
 g.setIndex(new BufferAttribute(data.index,1));
 g.computeVertexNormals();
 g.computeBoundingBox();
 g.computeBoundingSphere();
 data.normal=g.attributes.normal.array;
 data.bounds={min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray(),
  center:g.boundingSphere.center.toArray(),radius:g.boundingSphere.radius};
}
