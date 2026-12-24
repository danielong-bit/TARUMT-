# TAR UMT KL shuttle reference — verified 25 December 2026 (MYT)
These are *dated DSA timetable departures*, not a live feed or intermediate-stop arrivals. Times normalized to 24-hour Asia/Kuala_Lumpur (UTC+8). Geographic coordinates, dwell times, running times, and boarding exactly at every downstream stop are not established by these documents. An outside-campus route can be simulated and explicitly labeled as such. Do not invent current or future service departures.

Source landing page [DSA Bus Schedule](https://www.tarc.edu.my/dsa/a/transportation/bus-schedule/) (opened latest on Dec 25, 2026).
General policy [Bus Service](https://www.tarc.edu.my/dsa/a/transportation/university-college-bus-service/): Mon–Fri 07:15–21:15, Sat 07:15–17:15, no Sunday/public-holiday operation; altered schedules for exams and breaks. Specific dated schedules take precedence; e.g. normal semester p3 lists evening service until 18:45 Saturday and some 07:10 departures. 
[Official route maps](https://www.tarc.edu.my/dsa/a/transportation/bus-routes/) are dated 2022-11-10, useful route context but newer dated 2026 timetable takes priority for stop assignments:
- Wangsa Maju: https://www.tarc.edu.my/files/dsa/B35B9A16-0AA4-40D4-A810-AE7827DFEE19.pdf
- Teratai: https://www.tarc.edu.my/files/dsa/E5CD5543-B2F0-47CD-95EE-74B4F1C65049.pdf
- Genting Klang: https://www.tarc.edu.my/files/dsa/B51DBAD5-E280-435E-8E85-9F239FEA82FE.pdf
- Melati Utama: https://www.tarc.edu.my/files/dsa/C872EA37-F902-447F-9538-4F66A73AEF50.pdf
- PV residential: https://www.tarc.edu.my/files/dsa/67762A66-0D54-4E2B-8C1E-56CDC3D40F58.pdf

## Actual newest DSA December exam
Landing page lists exam 2026-12-21..31, updated 2026-12-23. [PDF](https://www.tarc.edu.my/files/dsa/3FE577A7-56AA-4BF8-9B8D-BFD5BFDD3FAF.pdf). Visual page inspection is essential: dates are red OVERPRINT text omitted by raw PDF extraction.
- p1 explicit only Dec 24, 28, 29 (pages dated updated Dec16).
- p2 explicit **no service Saturday Dec26**.
- p3 explicit only Dec21,22,23.
- Dec25/public holiday and Dec27/Sunday = no service under general policy. Dec30–31 are listed in landing page range but not in the actual dated timetable overprints: unconfirmed rather than assume.
- Four zones: Wangsa Maju, Melati Utama, PV18/Teratai/GK, PV10/12/13/15/16 (latter actual route via PV12/10).
- Campus outbound primary stops: Wangsa Maju = South Entrance Drop-off 2 Arena (returns via Gate7/East Campus → Bus Stop5 on this exam schedule); Melati Utama = Stop3 (returns Stop3); PV18/Teratai/GK = Stop4 (returns Stop4); PV residential = Stop1 (returns Stop1/2). Not interchangeable routes.
- Incoming external trips generally enter Gate7/East Campus; PV18 also Stop4. Footnote specifies university bus-stop pick-up/drop-off after 09:43, Melati LRT junction designated pickup/drop-off. No reliable intermediate ETA.
- Exact times p1 and p3 in src/overview/bus-schedule-data.mjs, including duplicate same-minute PV18 departures and originating estate label where stated. PDF p1 & p3 differ; do not conflate.

## Regular semester template — closest recently verified to normal school day
[PDF](https://www.tarc.edu.my/files/dsa/8D597F86-5692-4D4E-B077-A36DD09B4A98.pdf), landing page effective Nov2–Dec20 2026, last update Dec10. Printed date Oct30 on all 3 pages.
- p1 Monday–Thursday, p2 Friday, p3 Saturday. Not current schedule on Dec25 (exam + holiday).
- On Fri p2 explicit no service 12:25–14:08 due to prayers. HOWEVER exact Wangsa Maju row includes 14:05, contradicting footnote by 3 min; do not make authoritative claims for 14:05. Either flag/leave as printed or prioritize pause in simulation. Never silently change data.
- Mon–Thu and Fri primary outbound stops as above. Wangsa returns Arena in regular schedule; Melati starts/returns Stop3; PV18 Stop4; PV route Stop1 returning Stop1/2. Evening 19:30,20:25,21:10 departures for each column, but Melati/PV route descriptions become shared direction with Stop3 and Stop1. Sat shared late outbound route begins Stop4→Stop3→Stop1 and combines Melati and residential stops at 17:45,18:45 (don't create three buses from identical columns; vehicle count unknown). Friday 10:10 PV duplicate and Monday/Friday 09:40 PV10 duplicate are printed entries (count separately if simulating published departures).
- Note no PV15/PV16 pick-up/drop-off effective 12 July 2022, even if heading still includes PV15/16. 
- South Entrance Drop-off 2 Arena is NOT Gate1 public bus station. Current DSA route schedule distinguishes Gate7, East Campus, campus Bus Stops1–5, and external KL buses. [Public RapidKL DSA page](https://www.tarc.edu.my/dsa/a/transportation/public-bus-service/) separately lists route 250 (Wangsa Maju → Lebuh Ampang) and T250 (Wangsa Maju → Jalan Genting Klang PV16). Never conflate public RapidKL stop numbers with school shuttle zones.

## Other dated variants
[Holiday Oct9–31 PDF](https://www.tarc.edu.my/files/dsa/FA9B3B89-4A21-498D-987C-4C57548B8C01.pdf): p1 stamped Oct5 and explicitly applies Mon–Fri Oct12–31; p2 explicitly no Saturday service. 3 merged route zones B Wangsa Maju, I PV18/Teratai/GK, N Melati/PV. Inbound each 07:20,08:00,08:45,09:30. Outbound each 10:30,11:15,12:00,14:15,15:00,15:45,16:30,17:15,18:00,18:45 except B shows 17:00 oddly after 17:15 (printed, not silently corrected). p1 shared boarding specifically from Arena South Entrance Drop-off 2, then I via Stop4, N via Stop3 then Stop1. Dates Oct9–11 unclear beyond no Sat/Sun general rule. 
[Orientation June8–12 PDF](https://www.tarc.edu.my/files/dsa/8CC50B1A-353D-4E21-A562-DC4996E7B9EC.pdf): p1 Mon–Thu June8–11; p2 Fri June12 and explicit 12:25–14:08 prayer pause. Last outbound Wangsa 18:45, Melati 18:10, PV18 18:45, PV residential 18:45. Mon–Thu Melati several midday departures marked Arena, e.g. 10:15,12:30,13:15,14:20,15:25; remaining at Stop3. 
[Study leave May4–5 PDF](https://www.tarc.edu.my/files/dsa/280B02D1-A0F8-4448-B133-856BD7710375.pdf), p1 stamped Apr29: 3 zones B/I/N; incoming B/I 07:20,08:00,08:45,09:30 and N 07:20,08:15,09:00,09:45. Outbound B/I 10:15,11:00,11:45,12:30 plus 14:15,15:00,15:45,16:30,17:15,18:15,19:30,20:25,21:10. N 10:30,10:45,11:30,12:30 plus same afternoon/evening.
caf0ecd00ea434b2dd76354f77d2321f8e719250dc6f83f2a4f10a7773ff83c1  exam.pdf
0148d979aa721a99bb97700f8d7c6dc798b49f03dedac56c52d1338e2748de20  holiday.pdf
39737c8df83d98338a845057993ee5fe492fa6a318775beb5243c305f3410f25  orientation.pdf
44bf92727bfa99a111ac44c09231fb174bb351c6083547eb3157685c1d297edd  semester.pdf
52bd04eb4c71f0acaa241d0c1da58854bee7a738b7cbd2c91b813bce6bd11300  study.pdf

## DECA academic calendar corroboration
Official [Academic Calendar portal](https://www.tarc.edu.my/admissions/new-student/academic-calendar/) links current undergraduate PDFs for [June 2026 intake](https://www.tarc.edu.my/files/admissions/CB076094-88A3-41D8-BF38-6013AF8C4D03.pdf) and [November 2026 intake](https://www.tarc.edu.my/files/admissions/AF5D68C7-361B-4F6B-A831-8507CD137B16.pdf). Both identify Dec21–31 exam, Christmas Dec25 public holiday; Jan4–17 2027 semester holiday; classes next Jan18. June intake additionally Sep21–22 study leave, Sep23–Oct8 exam, Oct12–Nov1 semester break. Programmes have alternate calendars; no exact daily room-class schedules from this document. DSA bus notices still control actual operations, especially dates not covered by timetable.
