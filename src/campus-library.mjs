import { libraryApproach } from "./library-approach.mjs";
import { makeLibraryKit } from "./library-kit.mjs";
import { libraryExterior } from "./library-exterior.mjs";
import { libraryInterior } from "./library-interior.mjs";
import { LIBRARY_LIFT, libraryEntryGrade } from "./library-entry-grade.mjs";
const LIBRARY_ANCHOR = [-53.72, -72.08], LIBRARY_APPROACH = [-37.22, -72.08];
function installCampusLibrary(T, a, context = {}) {
 if (context.preserveV5Seed && a.rng) for (let i = 0; i < 60; i++) a.rng();
 const anchor = context.libraryAnchor || LIBRARY_ANCHOR, graded = a.highRelief && a.support, k = makeLibraryKit(T, a, anchor, graded ? LIBRARY_LIFT : 0);
 graded && libraryEntryGrade(T, a, anchor), libraryExterior(k);
 if (graded) libraryApproach(k, a, anchor);
 const spaces = libraryInterior(k); return { ...k.finish(), spaces };
}
export { LIBRARY_ANCHOR, LIBRARY_APPROACH, installCampusLibrary };
