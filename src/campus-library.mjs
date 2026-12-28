import {buildNow} from "./build-stages.mjs";
import { libraryApproach } from "./library-approach.mjs";
import { makeLibraryKit } from "./library-kit.mjs";
import { libraryExteriorStages } from "./library-exterior.mjs";
import { libraryInteriorStages } from "./library-interior.mjs";
import { LIBRARY_LIFT, libraryEntryGrade } from "./library-entry-grade.mjs";
const LIBRARY_ANCHOR = [-53.72, -72.08], LIBRARY_APPROACH = [-37.22, -72.08];
function installCampusLibrary(...args){return buildNow(installCampusLibraryStages(...args));}
export function* installCampusLibraryStages(T, a, context = {}) {
 if (context.preserveV5Seed && a.rng) for (let i = 0; i < 60; i++) a.rng();
 const anchor = context.libraryAnchor || LIBRARY_ANCHOR, graded = a.highRelief && a.support, k = makeLibraryKit(T, a, anchor, graded ? LIBRARY_LIFT : 0);
 yield;
 graded && libraryEntryGrade(T, a, anchor);
 yield* libraryExteriorStages(k);yield;
 if (graded) libraryApproach(k, a, anchor);
 yield;
 const spaces = yield* libraryInteriorStages(k);yield;
 return { ...k.finish(), spaces };
}
export { LIBRARY_ANCHOR, LIBRARY_APPROACH, installCampusLibrary };
