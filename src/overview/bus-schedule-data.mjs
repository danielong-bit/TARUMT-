// DSA dated departure data, transcribed from published PDFs (see docs/map-evidence/tarumt-bus-timetable-2026.md).
// Kept separate from in-game vehicles: this is a schedule reference, not a live service.
const U="https://www.tarc.edu.my/files/dsa/",E=U+"3FE577A7-56AA-4BF8-9B8D-BFD5BFDD3FAF.pdf#page=",S=U+"8D597F86-5692-4D4E-B077-A36DD09B4A98.pdf#page=",O=U+"8CC50B1A-353D-4E21-A562-DC4996E7B9EC.pdf#page=";
const L="19:30 20:25 21:10",M4="07:20 08:00 08:45 09:30",MU="07:35(MU/PV10) 08:20(MU/PV10) 09:00(MU/PV10) 09:40(MU/PV10)";
const WM="07:20 07:30 07:40 07:50 08:00 08:10 08:20 08:30 08:45 09:00 09:30 10:00";
const PV10E="07:20 07:25 07:35 07:45 07:55 08:00 08:10 08:20 08:30 08:35 09:00 09:30";
const PV18S="07:10(18/TR) 07:20(PV18) 07:45(PV18) 07:45(TR) 07:50(PV18) 08:20(PV18) 08:20(TR) 08:40(PV18) 08:40(TR) 09:20(PV18) 09:20(TR) 09:30(PV18) 09:40(TR) 09:55(PV18)";
const PV10S="07:20 07:30 07:40(PV10) 07:40(PV12) 07:50 08:00 08:20(PV10) 08:20(PV12) 08:30 08:45 09:00(PV10) 09:00(PV12) 09:10 09:20 09:40(PV10) 09:40(PV10) 09:50";
const PV10O="07:20 07:30 07:40 07:50 08:10 08:20 08:30 08:50 09:00 09:10 09:30 09:40 09:50";
const HOL="10:30 11:15 12:00 14:15 15:00 15:45 16:30 17:15 18:00 18:45";
const STU="10:15 11:00 11:45 12:30 14:15 15:00 15:45 16:30 17:15 18:15 "+L;
const s=x=>x?x.split(" "):[];
const r=(i,o,r2="",l="",n="")=>({inbound:s(i),outbound:s(o),outboundSecondRoute:s(r2),outboundLate:s(l),notes:n});
export const BUS_TIMETABLE_DATA={
 timezone:"Asia/Kuala_Lumpur",verificationDate:"2026-12-25",
 sourcePage:"https://www.tarc.edu.my/dsa/a/transportation/bus-schedule/",
 notes:"Dated TAR UMT DSA departures, not live ETAs. Duplicate times retained. OutboundSecondRoute and outboundLate indicate distinct printed route rows. Read VERIFIED.md for differences in stop order and conflicts.",
 routeZones:{
  wangsaMaju:{name:"Wangsa Maju",outboundMain:"Arena South Entrance Drop-off 2",returnExam:"Bus Stop 5",returnSemester:"Arena"},
  melatiUtama:{name:"Melati Utama",outboundMain:"Bus Stop 3",return:"Bus Stop 3"},
  pv18TerataiGK:{name:"PV18 / Teratai Residency / Genting Klang",outboundMain:"Bus Stop 4",return:"Bus Stop 4"},
  pv10_12:{name:"PV10/12/13/15/16 (route heading)",outboundMain:"Bus Stop 1",return:"Bus Stop 1/2",note:"Do not pick up/drop off at PV15/16; explicit semester notice."},
  combinedMelatiPv:{name:"Melati Utama / PV10/12 (combined)",outboundMain:"Bus Stop 3 via Bus Stop 1",return:"Bus Stop 3"},
  combinedMelatiPv18Pv:{name:"Combined evening route (Melati / PV18 / PV10)",outboundMain:"Bus Stop 4 via Bus Stops 3 and 1",return:"Bus Stop 3"}
 },
 exam_dec24_28_29:{
  source:E+"1",dates:["2026-12-24","2026-12-28","2026-12-29"],
  wangsaMaju:r(WM,"10:30 11:20 11:30 11:45 12:00 12:15 12:30 12:45 13:00 13:15 13:30 13:45 14:30 15:00 15:45 16:30 16:45 17:40 18:30 "+L),
  melatiUtama:r(M4,"11:30 12:30 13:20 15:15 16:40 17:40 18:30 "+L),
  pv18TerataiGK:r("07:45(PV18) 07:45(TR) 08:20(PV18) 08:20(TR) 09:30 10:00","10:30 11:20 11:40 12:20 12:40 13:00 13:30 14:15 15:00 15:30 16:20 16:40 17:40 18:30 "+L),
  pv10_12:r(PV10E,"10:30 11:20 11:30 11:40 11:50 12:00 12:10 12:20 12:30 12:40 12:50 13:00 13:10 13:20 13:30 13:45 14:15 14:45 15:15 15:45","16:20 16:30 16:40 17:40 18:30 "+L,"","Secondary route includes DK Suite Apt, PV12/10, Setapak Central etc.")
 },
 exam_dec21_22_23:{
  source:E+"3",dates:["2026-12-21","2026-12-22","2026-12-23"],
  wangsaMaju:r(WM,"10:30 11:20 11:30 11:45 12:00 12:15 12:30 12:45 13:00 13:15 13:30 13:45 14:00 14:30 15:00 15:15 15:45 16:20 16:30 16:45 17:40 18:30 "+L),
  melatiUtama:r(M4,"11:30 12:30 13:20 15:00 16:35 17:40 18:30 "+L),
  pv18TerataiGK:r("07:45(PV18) 07:45(PV18) 07:45(TR) 08:20(PV18) 08:20(PV18) 08:20(TR) 09:30 10:00","10:30 11:20 11:30 11:40 12:20 12:30 12:40 13:00 13:15 13:30 14:15 15:00 15:30 16:20 16:40 17:40 18:30 "+L),
  pv10_12:r(PV10E,"10:30 11:20 11:30 11:40 11:50 12:00 12:10 12:20 12:30 12:40 12:50 13:00 13:10 13:20 13:30 13:40 14:00 14:30 14:45 15:00 15:15 15:30 15:45","16:00 16:20 16:30 16:30 16:35 16:40 17:40 18:30 "+L)
 },
 exam_dec25:{source:"https://www.tarc.edu.my/admissions/new-student/academic-calendar/",dates:["2026-12-25"],noService:true},
 exam_dec27:{source:"https://www.tarc.edu.my/dsa/a/transportation/university-college-bus-service/",dates:["2026-12-27"],noService:true},
 exam_dec26:{source:E+"2",dates:["2026-12-26"],noService:true},
 exam_dec30_31:{dates:["2026-12-30","2026-12-31"],unknown:true,note:"Landing page exam range extends to Dec31, but no dated timetable overprint for Dec30 or 31."},
 semester_mon_thu:{
  source:S+"1",effective:"2026-11-02 through 2026-12-20 (Mon–Thu only)",
  wangsaMaju:r("07:10(LRT) 07:20 07:30 07:45 08:00 08:15 08:30 08:45 09:00 09:15 09:30 09:45 10:00","10:15 10:30 10:45 11:00 11:15 11:30 11:55 12:30 13:00 13:20 13:40 14:00 14:20 14:30 14:45 15:00 15:15 15:30 15:45 16:00 16:15 16:30 16:45 17:00 17:15 17:30 17:45 18:00 18:15 18:45","",L),
  melatiUtama:r(MU,"10:15 12:30 13:15 14:20 15:25 16:20 17:15 18:10","",L),
  pv18TerataiGK:r(PV18S,"10:00 10:15 10:30 10:45 11:15 11:35 12:00 12:15 12:45 13:00 13:30 13:45 14:15 14:30 14:45 15:00 15:15 15:30 15:45 16:00 16:15 16:30 16:45 17:00 17:15 17:30 18:00 18:15 18:45","",L),
  pv10_12:r(PV10S,"09:50 10:10 10:15 10:20 10:30 10:45 11:00 11:15 11:30 11:45 12:00 12:15 12:30 12:45 13:00 13:15 13:20 13:30 13:45 14:00 14:10 14:20 14:30 14:45 15:00 15:10 15:20 15:25 15:30 15:40","15:50 16:00 16:10 16:20 16:30 16:40 16:50 17:00 17:10 17:15 17:25 17:35 17:45 18:00 18:10 18:15 18:20 18:30 18:35 18:45 19:00",L)
 },
 semester_friday:{
  source:S+"2",effective:"2026-11-02 through 2026-12-20 (Fri only)",
  servicePause:"12:25–14:08 (printed); contradicts printed 14:05 Wangsa Maju, flagged",
  wangsaMaju:r("07:20 07:35 07:45 08:00 08:15 08:30 08:45 09:00 09:15 09:30 09:45","10:00 10:20 10:30 10:40 11:00 11:10 11:20 11:40 12:00 12:20 14:05 14:15 14:30 14:45 15:00 15:15 15:30 15:45 16:00 16:15 16:30 16:45 17:00 17:15 17:30 18:00 18:15 18:45","",L,"14:05 printed but in Friday pause, unconfirmed"),
  melatiUtama:r(MU,"10:10 11:10 12:00 14:20 15:30 16:20 17:20 18:10","",L),
  pv18TerataiGK:r(PV18S,"10:00 10:15 10:30 11:00 11:30 12:00 12:20 14:15 14:30 15:00 15:15 15:45 16:00 16:30 16:45 17:15 17:30 18:00 18:15 18:45","",L),
  pv10_12:r(PV10S,"09:50 10:10 10:10 10:20 10:30 10:45 11:00 11:10 11:20 11:30 11:40 12:00 12:00 12:10 12:20 14:10 14:15 14:20 14:30 14:45 15:00 15:15 15:30 15:45","16:00 16:10 16:20 16:30 16:45 17:00 17:10 17:20 17:30 17:45 18:00 18:10 18:20 18:45",L)
 },
 semester_saturday:{
  source:S+"3",effective:"2026-11-02 through 2026-12-20 (Saturday only)",
  wangsaMaju:r("07:35 08:30 09:20","10:20 11:20 12:10 14:00 14:45 15:30 16:30 17:30 18:20"),
  melatiUtama:r("07:20 08:10 09:00 09:50","10:45 11:30 13:45 14:30 15:45 16:45"),
  pv18TerataiGK:r("07:10 07:45 08:30 09:15 10:00","10:35 11:20 12:10 14:00(PV12/128) 14:45(PV12/128) 15:30(PV12/128) 16:15(PV12/128) 17:15(PV12/128)"),
  pv10_12:r("07:10 07:40 08:20 09:00 09:40","10:10 10:45 11:15 11:30 11:50 12:30 13:45 14:30 15:45 16:45","","","Saturday PV column boards Stop3→Stop1, combined with Melati"),
  combinedMelatiPv18Pv:{outbound:["17:45","18:45"],note:"Printed shared late route begins Stop4→Stop3→Stop1; times repeated across three columns. Fleet count not established."}
 },
 holiday_oct:{
  source:U+"FA9B3B89-4A21-498D-987C-4C57548B8C01.pdf#page=1",effective:"2026-10-12 through 2026-10-31 (Mon–Fri only)",
  wangsaMaju:r(M4,"10:30 11:15 12:00 14:15 15:00 15:45 16:30 17:15 17:00 18:45","","","17:00 appears after 17:15 in the official PDF; preserved, not assumed to mean 18:00."),
  pv18TerataiGK:r(M4,HOL),
  combinedMelatiPv:r(M4,HOL)
 },
 study_may:{
  source:U+"280B02D1-A0F8-4448-B133-856BD7710375.pdf#page=1",dates:["2026-05-04","2026-05-05"],
  wangsaMaju:r(M4,STU),
  pv18TerataiGK:r(M4,STU),
  combinedMelatiPv:r("07:20 08:15 09:00 09:45","10:30 10:45 11:30 12:30 14:15 15:00 15:45 16:30 17:15 18:15 "+L)
 },
 orientation_mon_thu:{
  source:O+"1",dates:["2026-06-08","2026-06-09","2026-06-10","2026-06-11"],
  wangsaMaju:r("07:20 07:35 07:45 08:00 08:15 08:30 08:45 09:00 09:15 09:30 09:45 10:00","10:15 10:30 10:45 11:15 11:30 13:00 13:20 13:40 14:00 14:20 14:45 15:00 15:30 15:45 16:15 16:30 17:00 17:15 17:45 18:00 18:30 18:45"),
  melatiUtama:r(MU,"10:15(Arena) 12:30(Arena) 13:15(Arena) 14:20(Arena) 15:25(Arena) 16:20 17:20 18:10","","","Times marked Arena depart Arena; otherwise Bus Stop 3."),
  pv18TerataiGK:r("07:20 07:30 08:00 08:10 08:40 08:50 09:40 09:30","10:00 10:30 10:45 11:15 11:30 12:15 13:00 13:45 14:30 14:45 15:15 15:30 16:00 16:15 16:45 17:00 17:30 18:00 18:15 18:45","","","09:40 is printed before 09:30 in inbound table. Both retained."),
  pv10_12:r(PV10O,"10:10 10:15 10:20 10:45 11:00 11:30 11:45 12:15 12:30 12:45 13:00 13:15 13:20 13:30 14:00 14:10 14:20 14:45 15:00 15:10 15:25 15:30 15:40","15:50 16:10 16:20 16:30 16:40 17:00 17:10 17:20 17:30 17:45 18:00 18:10 18:15 18:30 18:45")
 },
 orientation_friday:{
  source:O+"2",dates:["2026-06-12"],servicePause:"12:25–14:08",
  wangsaMaju:r("07:20 07:45 08:00 08:30 08:45 09:15 09:30 10:00","10:00 10:30 10:45 11:10 11:20 12:00 12:20 14:15 14:45 15:00 15:15 15:30 15:45 16:15 16:30 17:00 17:15 17:45 18:00 18:30 18:45"),
  melatiUtama:r(MU,"10:10 11:10 12:00 14:20 15:30 16:20 17:20 18:10"),
  pv18TerataiGK:r("07:20 07:30 08:00 08:10 08:40 08:50 09:30 09:40","10:00 10:30 11:00 11:30 12:00 12:20 14:15 14:30 15:00 15:15 15:45 16:00 16:30 16:45 17:15 17:30 18:00 18:15 18:45"),
  pv10_12:r(PV10O,"10:00 10:10 10:20 10:45 11:00 11:10 11:30 11:40 12:00 12:10 12:20 14:15 14:20 14:30 15:00 15:15 15:30 15:45","16:00 16:20 16:30 16:45 17:10 17:20 17:30 18:00 18:10 18:20 18:45")
 }
};
