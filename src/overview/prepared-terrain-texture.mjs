// Canvas produces top-down, straight-alpha RGBA8. A normal CanvasTexture
// uploads bottom-up (flipY=true). Keep bytes explicit on the DataTexture path.
export function bottomUpRgba(pixels,width,height){
 if(!(pixels instanceof Uint8ClampedArray||pixels instanceof Uint8Array)||!Number.isSafeInteger(width)||width<=0||!Number.isSafeInteger(height)||height<=0||pixels.length!==width*height*4)throw Error('Invalid prepared terrain image');
 const source=new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength),row=width*4;
 const result=new Uint8Array(source.length);
 for(let y=0;y<height;y++)result.set(source.subarray(y*row,(y+1)*row),(height-y-1)*row);
 return result;
}

// The worker owns these bytes until transfer. Swap in place with one scratch
// row so the input thread never needs to copy the entire 3975 by 2640 image.
export function orientWorkerPixels(pixels,width,height){
 const row=width*4,scratch=new Uint8ClampedArray(row);
 for(let top=0,bottom=(height-1)*row;top<bottom;top+=row,bottom-=row){
  scratch.set(pixels.subarray(top,top+row));
  pixels.copyWithin(top,bottom,bottom+row);
  pixels.set(scratch,bottom);
 }
}

export function preparedTerrainTexture(T,prepared,maxTextureSize,{
 createCanvas=()=>document.createElement('canvas'),createImageData=(pixels,w,h)=>new ImageData(pixels,w,h)
}={}){
 const {pixels,width,height}=prepared;
 // Three can resize a CanvasTexture to the current GPU limit. Do not assume
 // a raw DataTexture can take that path, or that a missing limit is safe.
 if(Number.isFinite(maxTextureSize)&&width<=maxTextureSize&&height<=maxTextureSize&&typeof T.DataTexture==='function'){
  try{
   const rgba=prepared.bottomUp?new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength):bottomUpRgba(pixels,width,height);
   const tex=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.UnsignedByteType);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
   tex.generateMipmaps=true;tex.flipY=false;tex.premultiplyAlpha=false;tex.unpackAlignment=4;
   // Retain CPU source bytes for WebGL context recovery.
   tex.needsUpdate=true;return tex;
  }catch{/* Keep the original Canvas path if direct allocation is unavailable. */}
 }
 const canvas=createCanvas();canvas.width=width;canvas.height=height;
 const original=prepared.bottomUp?new Uint8ClampedArray(bottomUpRgba(pixels,width,height).buffer):pixels;
 canvas.getContext('2d',{willReadFrequently:true}).putImageData(createImageData(original,width,height),0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
