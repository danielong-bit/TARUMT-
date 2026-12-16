import {makeLibraryKit} from './library-kit.mjs';
import {libraryExterior} from './library-exterior.mjs';
import {libraryInterior} from './library-interior.mjs';
import {LIBRARY_LIFT,libraryEntryGrade} from './library-entry-grade.mjs';

export const LIBRARY_ANCHOR=[-53.72,-72.08];
export const LIBRARY_APPROACH=[-37.22,-72.08];
/**
 * Replace, don't overlay, the old LIBRARY · SUNNYDAE bld call. Distances,
 * ground-floor circulation and inaccessible upper volumes are artistic, not
 * measured. Public names/uses and matching photos are listed in the reference.
 */
export function installCampusLibrary(T,a,context={}){
  // Prior V5 solid block sampled 10 windows × 3 rows × 2 façades. Only the
  // integration replacing that primitive should request seed compatibility.
  if(context.preserveV5Seed&&a.rng) for(let i=0;i<60;i++)a.rng();
  const anchor=context.libraryAnchor||LIBRARY_ANCHOR;
  const graded=a.highRelief&&a.support;
  const k=makeLibraryKit(T,a,anchor,graded?LIBRARY_LIFT:0);
  if(graded)libraryEntryGrade(T,a,anchor);
  libraryExterior(k);
  const spaces=libraryInterior(k);
  return {...k.finish(),spaces};
}
