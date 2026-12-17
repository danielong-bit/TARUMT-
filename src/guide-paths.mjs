import { YUM_YUM_ROUTES } from "./yum-yum.mjs";
function guidePath(line, highRelief) {
 const { id, p } = line;
 return highRelief ? id === "yum-lane" ? YUM_YUM_ROUTES["east-gallery"].slice(1) : id === "rimba-north" ? [p[0], [-103.35, 3.52], [-103.35, 11.9], [-104.72, 19.5], p.at(-1)] : p : p;
}
export { guidePath };
