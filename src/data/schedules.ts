import type { BranchSchedule, GeofenceZone } from "../types/attendance";

export const SCHEDULES_BY_BRANCH_SECTION: Record<string, BranchSchedule> = {
  "B.Pharm • Sec-A": {
    "section": "A",
    "room": "TL-113",
    "subjects": [
      {
        "code": "BPT201T",
        "name": "Applied Biostatistics and Data Analytics for Pharmaceutical Sciences",
        "faculty": "Dr. Smriti Ojha (SO)"
      },
      {
        "code": "BPT202T",
        "name": "Biochemistry",
        "faculty": "Mr. Sandeep Singh (SKS)"
      },
      {
        "code": "BPT203T",
        "name": "Human Anatomy, Physiology and Pathophysiology II",
        "faculty": "Dr. Rohit Kumar (RK)"
      },
      {
        "code": "BPT204T",
        "name": "Pharmaceutical Organic Chemistry",
        "faculty": "Mrs. Amrita Singh (AS)"
      },
      {
        "code": "BPT205T",
        "name": "Pharmacognosy and Phytochemistry",
        "faculty": "Dr. Anju Verma (AV)"
      },
      {
        "code": "BPT206T",
        "name": "Physical Pharmaceutics",
        "faculty": "Dr. Sunil Kumar Raman (SKR)"
      },
      {
        "code": "BPT207P",
        "name": "Biochemistry Practical",
        "faculty": "Mr. Sandeep Kumar Singh / Mr. Tasneef Ahmad / Ms. Safina Khatoon"
      },
      {
        "code": "BPT208P",
        "name": "Human Anatomy, Physiology and Pathophysiology II Practical",
        "faculty": "Dr. Smriti Pandey / Ms. Sushmita Chand / Aradhana Kushwaha / Anas Khan"
      },
      {
        "code": "BPT209P",
        "name": "Pharmaceutical Organic Chemistry Practical",
        "faculty": "Mrs. Amrita Singh / Ms. Preeti / Mr. Nitin Kumar / Mr. Saurabh Singh / Anas Khan"
      },
      {
        "code": "BPT210P",
        "name": "Pharmacognosy and Phytochemistry Practical",
        "faculty": "Dr. Anju Verma / Ms. Safina Khatoon / Mr. Anuj Srivastava"
      },
      {
        "code": "BPT211P",
        "name": "Physical Pharmaceutics Practical",
        "faculty": "Dr. Sunil Kumar Raman / Ms. Safina Khatoon / Mr. Anuj Srivastava / Ms. Preeti"
      },
      {
        "code": "BPT212P",
        "name": "Mental Well-Being, Stress & Conflict Management (SEC*)",
        "faculty": "Mr. Tasneef Ahmad / Mrs. Safina Khatoon"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BPT202T-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT202T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1020-BPT205T-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT205T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1110-BPT201T-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BPT201T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1200-BPT206T-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BPT206T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1420-BPT207P-P1",
        "day": "Monday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT207P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P1",
        "room": "TL-115 / Lab"
      },
      {
        "id": "MON-1420-BPT208P-P2",
        "day": "Monday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT208P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P2",
        "room": "TL-115 / Lab"
      },
      {
        "id": "MON-1420-BPT209P-P3",
        "day": "Monday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT209P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P3",
        "room": "TL-115 / Lab"
      },
      {
        "id": "MON-1420-BPT210P-P4",
        "day": "Monday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT210P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P4",
        "room": "TL-115 / Lab"
      },
      {
        "id": "TUE-0930-BPT202T-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT202T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1020-BPT203T-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT203T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1110-BPT204T-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BPT204T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1200-BPT205T-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BPT205T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1420-BPT208P-P1",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT208P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P1",
        "room": "TL-115 / Lab"
      },
      {
        "id": "TUE-1420-BPT209P-P2",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT209P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P2",
        "room": "TL-115 / Lab"
      },
      {
        "id": "TUE-1420-BPT210P-P3",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT210P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P3",
        "room": "TL-115 / Lab"
      },
      {
        "id": "TUE-1420-BPT211P-P4",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT211P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P4",
        "room": "TL-115 / Lab"
      },
      {
        "id": "WED-0930-BPT206T-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT206T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1020-BPT204T-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT204T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1110-BPT202T-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BPT202T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1200-BPT201T-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BPT201T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1420-BPT207P-P2",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT207P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P2",
        "room": "TL-115 / Lab"
      },
      {
        "id": "WED-1420-BPT208P-P3",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT208P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P3",
        "room": "TL-115 / Lab"
      },
      {
        "id": "WED-1420-BPT209P-P4",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT209P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P4",
        "room": "TL-115 / Lab"
      },
      {
        "id": "WED-1420-BPT211P-P1",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT211P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P1",
        "room": "TL-115 / Lab"
      },
      {
        "id": "THU-0930-BPT204T-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT204T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1020-BPT206T-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT206T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1110-BPT203T-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BPT203T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1200-BPT205T-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BPT205T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1420-BPT207P-P4",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT207P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P4",
        "room": "TL-115 / Lab"
      },
      {
        "id": "THU-1420-BPT209P-P1",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT209P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P1",
        "room": "TL-115 / Lab"
      },
      {
        "id": "THU-1420-BPT210P-P2",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT210P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P2",
        "room": "TL-115 / Lab"
      },
      {
        "id": "THU-1420-BPT211P-P3",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT211P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P3",
        "room": "TL-115 / Lab"
      },
      {
        "id": "FRI-0930-BPT205T-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT205T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "FRI-1020-BPT203T-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT203T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "FRI-1110-BPT212P-P1",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BPT212P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1110-BPT212P-P4",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BPT212P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P4",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BPT207P-P3",
        "day": "Friday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT207P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P3",
        "room": "TL-115 / Lab"
      },
      {
        "id": "FRI-1420-BPT208P-P4",
        "day": "Friday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT208P",
        "type": "P4 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P4",
        "room": "TL-115 / Lab"
      },
      {
        "id": "FRI-1420-BPT210P-P1",
        "day": "Friday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT210P",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P1",
        "room": "TL-115 / Lab"
      },
      {
        "id": "FRI-1420-BPT211P-P2",
        "day": "Friday",
        "start": "14:20",
        "end": "16:50",
        "subject": "BPT211P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 3,
        "group": "P2",
        "room": "TL-115 / Lab"
      },
      {
        "id": "SAT-0930-BPT203T-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BPT203T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "SAT-1020-BPT204T-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BPT204T",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "SAT-1110-BPT212P-P2",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BPT212P",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1110-BPT212P-P3",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BPT212P",
        "type": "P3 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P3",
        "room": "Practical Lab"
      }
    ]
  },
  "B.Tech CE • Sec-A": {
    "section": "A",
    "room": "TL-206",
    "subjects": [
      {
        "code": "BCE-161",
        "name": "Building Planning and Drawing",
        "faculty": "Dr. Saurabh Kumar (SK)"
      },
      {
        "code": "BCE-162",
        "name": "Design Thinking in Civil Engineering",
        "faculty": "Dr. Rohit Kumar (RK)"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Ravishankar Gupta (RG) / Dr. Bindeshwar Singh (BS) / Dr. Awadhesh Kumar (AK) / Monu (M)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Satya Prakash Yadav (SPY, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Mohammad Hasan (MH) & Miss Uzma Faiz (UF)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Pooja Singh / Dr. Satyanath / Dr. Chotelal"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BCE162-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCE-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-0930-BHS152-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1110-BEE160-P1T1",
        "day": "Monday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BHS152-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "MON-1510-BSM190-P1T1",
        "day": "Monday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BCE161-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCE-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BHS152-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BCE161-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BCE-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "TUE-1510-BSM190-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BCE161-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCE-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BCE162-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCE-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1110-BEE160-P2T2",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1420-BHS152-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "WED-1510-BCE161-ALL",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCE-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "WED-1600-BHS152-P1T1",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-206"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-1020-BEE160-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-1110-BSM190-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-1200-BSM160-P2T2",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-206"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "FRI-1020-BEE160-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "FRI-1110-BSM190-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "FRI-1200-BSM160-P1T1",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-206"
      },
      {
        "id": "FRI-1510-BHS152-P2T2",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-206"
      },
      {
        "id": "SAT-0930-BSM160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "SAT-1020-BEE160-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "SAT-1110-BSM190-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      }
    ]
  },
  "B.Tech CE • Sec-B": {
    "section": "B",
    "room": "TL-206",
    "subjects": [
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Mohammad Hasan (MH) & Akash Kumar Singh (AKS)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Pooja Singh / Dr. Satyanath"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Raj Kamal Tiwari (RKT) / Dr. Rohit Babu (RB) / Dr. Nikita Prajapati (NP) / Anukriti Sharma (AS)"
      },
      {
        "code": "BCE-161",
        "name": "Building Planning and Drawing",
        "faculty": "Dr. Saurabh Kumar (SK) / Dr. Deepak Prasad (DP) / Mr. Ramendra Pandey (RP)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional Communication",
        "faculty": "Dr. Sushama Pandey (SP, HSSD)"
      },
      {
        "code": "BCE-162",
        "name": "Design Thinking in Civil Engineering",
        "faculty": "Dr. Rohit Kumar (RK) / Dr. Abhishek Prakash Paswan (APP)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "MON-1020-BEE160-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "MON-1110-BSM190-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "MON-1420-BCE162-P2T2",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BCE-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BHS152-P1T1",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BSM160-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "TUE-1020-BEE160-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "TUE-1110-BSM190-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "TUE-1510-BHS152-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-206"
      },
      {
        "id": "TUE-1600-BSM160-P2T2",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-206"
      },
      {
        "id": "WED-0930-BSM160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "WED-1020-BEE160-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "WED-1110-BSM190-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "WED-1200-BHS152-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-0930-BCE161-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCE-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BEE160-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BHS152-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-1510-BCE161-ALL",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCE-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "THU-1600-BSM160-P1T1",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-206"
      },
      {
        "id": "FRI-0930-BCE161-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCE-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BHS152-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BCE161-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BCE-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-206"
      },
      {
        "id": "FRI-1510-BSM190-P1T1",
        "day": "Friday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-0930-BSM190-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1020-BCE162-P1T1",
        "day": "Saturday",
        "start": "10:20",
        "end": "12:00",
        "subject": "BCE-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1110-BEE160-P2T2",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BHS152-P1T1",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-206"
      }
    ]
  },
  "B.Tech CHE • Sec-A": {
    "section": "A",
    "room": "TL-110",
    "subjects": [
      {
        "code": "BCH-124",
        "name": "Creativity for Chemical Engineers",
        "faculty": "Jyoti / Aditi Yadav (AY) / Deepa Agrahari (DA)"
      },
      {
        "code": "BEE-160",
        "name": "Basics of Electrical Engineering",
        "faculty": "Dr. Shekhar Yadav (SY) / Monu (M)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Tulsi Verma (TV, HSSD) / Badal Kumar (BK, HSSD)"
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": "Kuldeep Kumar (KK)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Vinod Baniya (VB) & Abhinav Gaur (AG)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Prof. R K Yaadav (RKY)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "MON-1020-BSM190-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "MON-1110-BHS152-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "MON-1200-BEE160-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "TUE-0930-BCH124-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCH-124",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "CH-207"
      },
      {
        "id": "TUE-1110-BME157A-P1T1",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BME-157A",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BEE160-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "TUE-1510-BME157A-ALL",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "WED-0930-BEE160-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1110-BSM190-P1T1",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1420-BHS152-P1T1",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1510-BSM190-P2T2",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "THU-1020-BSM190-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "THU-1110-BHS152-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "THU-1200-BEE160-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "THU-1420-BHS152-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-110"
      },
      {
        "id": "THU-1510-BEE160-P1T1",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "FRI-1020-BSM190-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "FRI-1110-BHS152-P2T2",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BME157A-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "FRI-1510-BSM160-P2T2",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-110"
      },
      {
        "id": "FRI-1600-BHS152-P1T1",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-110"
      },
      {
        "id": "SAT-0930-BCH124-P1T1",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCH-124",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "CH-207"
      },
      {
        "id": "SAT-0930-BME157A-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-157A",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1110-BME157A-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "SAT-1200-BSM160-P1T1",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-110"
      }
    ]
  },
  "B.Tech CSE • Sec-A": {
    "section": "A",
    "room": "TL-109",
    "subjects": [
      {
        "code": "BCS-161",
        "name": "Web Designing-2",
        "faculty": "Dr. Raj Kumar / Mr. Adarsh Kumar / Ram Kumar / Amrita Raj"
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": "P1: Dr. Shailesh Kumar / P2: Dr. Anu Raj; Ms. Supriya Mishra"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Awadhesh Kumar (AK) / Ankita Upadhyay (AU)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Shivangi Gautam (SG, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Kumari Kanta (KK) & Deepali Maurya (DM)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Chote Lal (CL) / Dr. Preeti"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BCS161-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-0930-BEE160-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1110-BSM190-P1T1",
        "day": "Monday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BSM190-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "MON-1510-BHS152-P1T1",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-109"
      },
      {
        "id": "MON-1600-BSM160-P1T1",
        "day": "Monday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-109"
      },
      {
        "id": "TUE-0930-BCS161-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BEE160-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1110-BSM190-P2T2",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1510-BHS152-ALL",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "TUE-1600-BSM160-P2T2",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-109"
      },
      {
        "id": "WED-0930-BCS162-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "WED-1110-BCS162-P2T2",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-01"
      },
      {
        "id": "WED-1110-BHS152-P1T1",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1420-BCS161-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "WED-1510-BSM190-ALL",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "WED-1600-BHS152-P2T2",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-109"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-1020-BEE160-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-1110-BCS161-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-1420-BHS152-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BHS152-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "FRI-1020-BEE160-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "FRI-1110-BSM190-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "SAT-0930-BSM160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "SAT-1020-BEE160-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "SAT-1110-BSM160-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      }
    ]
  },
  "B.Tech CSE • Sec-B": {
    "section": "B",
    "room": "TL-109",
    "subjects": [
      {
        "code": "BCS-161",
        "name": "Web Designing-2",
        "faculty": "Dr. Raj Kumar (RajK) / Dr. Shwet Ketu"
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": "P1: Dr. Pradeep Kumar Singh / P2: Dr. Sushil; Ms. Vaibhavi"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Shikha Singh (SS) / Utkarsh Shukla (US)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Shivangi Gautam (SG, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Kumari Kanta (KK) & Shristi Srivastva (SS)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Satyanath (SN) / Dr. Shubham Jaiswal (SJ)"
      }
    ],
    "slots": [
      {
        "id": "MON-1020-BEE160-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "MON-1110-BSM160-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "MON-1420-BEE160-P1T1",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BHS152-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "TUE-1020-BEE160-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "TUE-1110-BSM160-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "TUE-1200-BHS152-P2T2",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-109"
      },
      {
        "id": "TUE-1420-BSM190-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "TUE-1510-BEE160-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BHS152-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "WED-1020-BEE160-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "WED-1110-BSM160-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-0930-BCS161-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BCS162-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "THU-1110-BSM190-P1T1",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BSM190-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-1510-BCS161-ALL",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "THU-1600-BSM160-P1T1",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-109"
      },
      {
        "id": "FRI-0930-BCS161-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BCS162-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-01"
      },
      {
        "id": "FRI-1110-BSM190-P2T2",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BSM190-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "FRI-1510-BCS161-ALL",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-109"
      },
      {
        "id": "FRI-1600-BHS152-P1T1",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-109"
      },
      {
        "id": "SAT-0930-BHS152-P1T1",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1110-BHS152-P1T1",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BSM160-P2T2",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-109"
      }
    ]
  },
  "B.Tech CSE • Sec-C": {
    "section": "C",
    "room": "TL-201",
    "subjects": [
      {
        "code": "BCS-161",
        "name": "Web Designing-2",
        "faculty": "Ms. Neha Singh / Dr. Pawan Kumar Mall / Dr. Pradeep Kumar Singh"
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": "Dr. Vimal / Devanshi Dwivedi"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Anil Kumar Pal (AP) / Prof. AK Pandey (AKP) / Dr. Navdeep Singh (NS)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Sushama Pandey (SP, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Harsha Pandey (HP) & Nafesa Khatoon (NK)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Shubham Jaiswal (SJ) / Dr. Pooja Singh / Dr. Nirmala Kumari"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BCS162-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "MON-1110-BHS152-P2T2",
        "day": "Monday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BEE160-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "TUE-0930-BCS161-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1110-BHS152-P1T1",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BEE160-P2T2",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BCS161-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BSM190-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1110-BCS162-P2T2",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-02"
      },
      {
        "id": "WED-1420-BEE160-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "WED-1510-BCS161-ALL",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "WED-1600-BHS152-P2T2",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-201"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-1020-BSM190-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-1110-BCS161-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-1200-BEE160-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-1420-BHS152-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-1510-BSM160-P2T2",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-201"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "FRI-1020-BSM190-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "FRI-1110-BHS152-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "FRI-1420-BEE160-P1T1",
        "day": "Friday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BSM190-P2T2",
        "day": "Friday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1600-BSM160-P1T1",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-201"
      },
      {
        "id": "SAT-0930-BSM160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "SAT-1020-BSM190-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "SAT-1110-BHS152-P1T1",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-201"
      }
    ]
  },
  "B.Tech CSE • Sec-D": {
    "section": "D",
    "room": "TL-201",
    "subjects": [
      {
        "code": "BCS-161",
        "name": "Web Designing-2",
        "faculty": "Dr. Raj Kumar (RajK) / Dr. Ninni Singh (NS) / Dr. Abhishek Verma (AbV)"
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": "P1: Mr. Sanjay Kumar / P2: Dr. Rohit; Ms. Neelam Chauhan"
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Amit Verma (AV) / Prof. AN Tiwari (ANT) / Dr. Anil Kumar Pal (AP) / Ankita Upadhyay (AU)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Satya Prakash Yadav (SPY, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Kumari Kanta (KK) & Saloni Singh (SS)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Dr. Shubham Jaiswal (SJ) / Dr. Nirmala Kumari (NK)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "MON-1020-BSM190-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "MON-1110-BCS161-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "MON-1510-BEE160-ALL",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "MON-1600-BHS152-P2T2",
        "day": "Monday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-201"
      },
      {
        "id": "TUE-0930-BSM160-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "TUE-1020-BSM190-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "TUE-1110-BHS152-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "TUE-1200-BSM160-P2T2",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-201"
      },
      {
        "id": "TUE-1510-BEE160-ALL",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "TUE-1600-BHS152-P1T1",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-201"
      },
      {
        "id": "WED-0930-BSM160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "WED-1020-BSM190-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "WED-1110-BHS152-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "THU-0930-BHS152-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BSM190-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1110-BCS162-P1T1",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-162",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "THU-1110-BHS152-P2T2",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BSM190-P1T1",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1600-BEE160-ALL",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "FRI-0930-BCS161-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BEE160-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1110-BCS162-P2T2",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-162",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-01"
      },
      {
        "id": "FRI-1420-BCS161-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BCS-161",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-201"
      },
      {
        "id": "SAT-0930-BCS161-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BCS-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-0930-BEE160-P1T1",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BSM160-P1T1",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-201"
      }
    ]
  },
  "B.Tech ECE • Sec-A": {
    "section": "A",
    "room": "TL-207",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. Sushil Kumar Saroj (SKS) / Ms. Sonam Dubey (SD)"
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": "Dr. Vijay Shankar Chaudhary (VSC) / Dr. Prince Kumar Singh (PKS) / Dr. Dinesh Kumar Kotary (DKK)"
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": "Mr. Nagendra Kumar Gautam (NKG, Guest Faculty)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": "Tanya Srivastava (TS, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Harish Chandra (HC) & Pragya Mishra (PM)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "DKD / AKP / SKY / GRP / BB / HY"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BCS160-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC2"
      },
      {
        "id": "MON-0930-BEC157-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1110-BSM181-P2T2",
        "day": "Monday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BSM160-P2T2",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-207"
      },
      {
        "id": "MON-1510-BHS151-ALL",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "MON-1600-BHS151-P1T1",
        "day": "Monday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-207"
      },
      {
        "id": "TUE-0930-BCS160-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC2"
      },
      {
        "id": "TUE-0930-BEC157-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1110-BSM181-P1T1",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BEC157-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-1510-BHS151-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-207"
      },
      {
        "id": "TUE-1600-BSM160-P1T1",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-207"
      },
      {
        "id": "WED-0930-BEC170-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEC-170",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1200-BEC157-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "WED-1420-BHS151-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "WED-1510-BEC170-P1T1",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BEC-170",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "THU-1020-BSM181-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "THU-1110-BCS160-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "THU-1200-BHS151-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "FRI-1020-BSM181-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "FRI-1110-BCS160-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "SAT-0930-BSM160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "SAT-1020-BSM181-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "SAT-1110-BCS160-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      }
    ]
  },
  "B.Tech ECE • Sec-B": {
    "section": "B",
    "room": "TL-207",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. Sushil Kumar Saroj (SKS) / BKS"
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": "Dr. Meenakshi Chaudhary (MC) / Dr. G. D. Bharti (GDB) / Dr. Pragyey Kumar Kaushik (PKK)"
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": "Dr. Sudhanshu Verma (SV, Asst. Prof.)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": "Tanya Srivastava (TS, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Harish Chandra (HC) & Km. Shrishti Yadav (KY)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "AKP / BB / SP / PS"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "MON-1020-BSM181-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "MON-1110-BCS160-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "MON-1200-BHS151-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-0930-BSM160-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-1020-BSM181-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-1110-BCS160-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-1200-BEC157-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "TUE-1420-BEC170-P1T1",
        "day": "Tuesday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BEC-170",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BSM160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "WED-1020-BSM181-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "WED-1110-BCS160-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "THU-0930-BCS160-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC2"
      },
      {
        "id": "THU-0930-BEC157-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1110-BSM181-P2T2",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BSM160-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-207"
      },
      {
        "id": "THU-1510-BHS151-ALL",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "THU-1600-BHS151-P1T1",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-207"
      },
      {
        "id": "FRI-0930-BCS160-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC2"
      },
      {
        "id": "FRI-0930-BEC157-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1110-BSM181-P1T1",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BHS151-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      },
      {
        "id": "FRI-1510-BSM160-P1T1",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-207"
      },
      {
        "id": "FRI-1600-BHS151-P2T2",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-207"
      },
      {
        "id": "SAT-0930-BEC170-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEC-170",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BEC157-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-207"
      }
    ]
  },
  "B.Tech ECE • Sec-C": {
    "section": "C",
    "room": "TL-204",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. B.K. Sharma (BKS) / Dr. Sushil Kumar Saroj (SKS)"
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": "Dr. Chandan (DC, Asst. Prof.) / Mr. Vibhanshu Srivastava (VBS)"
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": "Dr. Sudhanshu Verma (SV, Asst. Prof.)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": "Dr. Rajput Nitu Kumari (RN, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Manmohan Pandey (MP) & Km. Shrishti Tripathi (ST)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "SKY / AKV / BB / DM / RT"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BCS160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "MON-1020-BEC157-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "MON-1200-BSM181-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "MON-1420-BSM160-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "TUE-0930-BCS160-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "TUE-1020-BHS151-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "TUE-1110-BSM160-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "TUE-1200-BSM181-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "TUE-1420-BSM160-P2T2",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-204"
      },
      {
        "id": "TUE-1510-BEC157-P1T1",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BEC-157",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BCS160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "WED-1020-BEC157-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "WED-1110-BSM160-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "WED-1200-BHS151-P1T1",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-204"
      },
      {
        "id": "THU-0930-BEC170-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEC-170",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BSM181-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1110-BHS151-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "THU-1420-BCS160-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC2"
      },
      {
        "id": "THU-1510-BSM160-P1T1",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-204"
      },
      {
        "id": "FRI-0930-BSM181-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "FRI-1020-BEC170-P2T2",
        "day": "Friday",
        "start": "10:20",
        "end": "12:00",
        "subject": "BEC-170",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1510-BHS151-P2T2",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-204"
      },
      {
        "id": "FRI-1600-BHS151-ALL",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "SAT-0930-BCS160-P1T1",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC2"
      },
      {
        "id": "SAT-0930-BEC157-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1110-BSM181-P1T1",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      }
    ]
  },
  "B.Tech ECE(IOT) • Sec-A": {
    "section": "A",
    "room": "TL-204",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. Ram Kumar (RamK) / Dr. Swapnita / Sudha Gautam (SG)"
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": "Dr. Raj Kumar Singh (RKS, Asst. Prof.)"
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": "Mr. Tushant Kumar (TK, Guest Faculty)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": "Dr. Rajput Nitu Kumari (RN, Guest Faculty, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Manmohan Pandey (MP) & Nandita Tiwari (NT)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "SKS / SKY / SP / AKV / BB / GRP"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BEC170-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEC-170",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1110-BHS151-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "MON-1420-BSM181-P2T2",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BEC170-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEC-170",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1110-BCS160-P2T2",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1510-BSM160-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-204"
      },
      {
        "id": "TUE-1600-BHS151-ALL",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "WED-0930-BCS160-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BEC157-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEC-157",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1110-BSM181-P1T1",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1420-BHS151-P2T2",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-204"
      },
      {
        "id": "WED-1510-BSM160-P1T1",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-204"
      },
      {
        "id": "WED-1600-BHS151-ALL",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "THU-1020-BCS160-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "THU-1200-BSM181-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "THU-1420-BEC157-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "FRI-1020-BCS160-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "FRI-1110-BSM160-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "FRI-1200-BSM181-ALL",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "FRI-1420-BHS151-P1T1",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-204"
      },
      {
        "id": "SAT-0930-BEC157-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BEC-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "SAT-1020-BCS160-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "SAT-1110-BSM160-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      },
      {
        "id": "SAT-1200-BSM181-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-204"
      }
    ]
  },
  "B.Tech EE • Sec-A": {
    "section": "A",
    "room": "TL-202",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. Swapnita Srivastava (SS)"
      },
      {
        "code": "BEE-159",
        "name": "Basics of Electrical Machines & Protective Equipments",
        "faculty": "Dr. Vivek Patel (VP) / Dr. Ravi Shankar Gupta (RSG)"
      },
      {
        "code": "BEE-161",
        "name": "Design Thinking in Electrical Systems",
        "faculty": "Dr. Rohit Babu (RB) / Dr. Divyanshi Srivastava (DDS)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": "Garima Yadav (GY, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Amit Kumar Barnwal (AKB) & Rohit Kasera (RK)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "BKP / AKP / AKM / AN / PG / SC"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BEE159-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEE-159",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-0930-BEE161-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1110-BCS160-P2T2",
        "day": "Monday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-02"
      },
      {
        "id": "MON-1420-BCS160-P1T1",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1600-BHS151-ALL",
        "day": "Monday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "TUE-0930-BEE159-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEE-159",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BEE161-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BSM160-P1T1",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-202"
      },
      {
        "id": "TUE-1510-BCS160-ALL",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "TUE-1600-BHS151-P1T1",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-202"
      },
      {
        "id": "WED-0930-BSM160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-1020-BSM181-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-1200-BHS151-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-1510-BHS151-P2T2",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-202"
      },
      {
        "id": "WED-1600-BSM160-P2T2",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-202"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "THU-1020-BSM181-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "THU-1110-BEE159-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "THU-1200-BHS151-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-1020-BSM181-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-1110-BEE159-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-1200-BCS160-ALL",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-1420-BSM181-P1T1",
        "day": "Friday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-0930-BSM181-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BCS160-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      }
    ]
  },
  "B.Tech EE • Sec-B": {
    "section": "B",
    "room": "TL-202",
    "subjects": [
      {
        "code": "BCS-160",
        "name": "Introduction to C Programming",
        "faculty": "Dr. Swapnita Srivastava (SS) / Dr. Ram / Dr. Vipul Narayan (VN)"
      },
      {
        "code": "BEE-159",
        "name": "Basics of Electrical Machines & Protective Equipments",
        "faculty": "Dr. Ravishankar Gupta (RSG) / Dr. Shikha Singh (SS) / Mr. Rajkamal Tiwari (RKT)"
      },
      {
        "code": "BEE-161",
        "name": "Design Thinking in Electrical Systems",
        "faculty": "Dr. Sapna B Verma (SBV) / Amit Verma (AV)"
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": "Garima Yadav (GY, HSSD)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Amit Kumar Barnwal (AKB) & Vivek Kushwaha (VK)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "AKV / SKS / SKY / AJS / PG / AN"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM160-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "MON-1020-BSM181-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "MON-1110-BSM160-P1T1",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-202"
      },
      {
        "id": "MON-1200-BHS151-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "MON-1420-BHS151-P2T2",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-202"
      },
      {
        "id": "TUE-0930-BSM160-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "TUE-1020-BSM181-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "TUE-1200-BCS160-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-0930-BSM181-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1110-BEE159-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-1200-BCS160-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "WED-1420-BSM181-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "THU-0930-BEE159-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEE-159",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BEE161-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-161",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1110-BCS160-P2T2",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-02"
      },
      {
        "id": "THU-1420-BSM160-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "THU-1510-BSM181-P2T2",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BEE159-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BEE-159",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BEE161-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BEE-161",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1110-BCS160-P1T1",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-02"
      },
      {
        "id": "FRI-1420-BSM160-P2T2",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-202"
      },
      {
        "id": "FRI-1510-BHS151-ALL",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "FRI-1600-BHS151-P1T1",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-202"
      },
      {
        "id": "SAT-0930-BCS160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BCS-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "SAT-1020-BHS151-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      },
      {
        "id": "SAT-1110-BEE159-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-202"
      }
    ]
  },
  "B.Tech IT • Sec-A": {
    "section": "A",
    "room": "TL-203",
    "subjects": [
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Nikita Prajapati (NP) / Dr. Anil Kumar Pal (AP) / Arushi Gupta (AG)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Dr. Milind Raj Anand (MRA, HSSD)"
      },
      {
        "code": "BIT-154",
        "name": "Object Oriented Programming with C++",
        "faculty": "Prof. Sarvapal Singh (SPS) + Mr. Dharmesh Sonkar (DS)"
      },
      {
        "code": "BIT-155",
        "name": "Design Thinking for Software Development",
        "faculty": "Ms. Niharika Singh (NiH) + Sc.4"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Vinod Baniya (VB) & Khushboo Maurya (KM)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Prof. PP Pande (PPP) / Dr. Satyanath (SN) / Dr. Chotelal (CL)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BIT155-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BIT-155",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-1"
      },
      {
        "id": "MON-0930-BSM190-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BSM160-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "MON-1510-BHS152-P1T1",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-203"
      },
      {
        "id": "TUE-0930-BIT154-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BIT-154",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "TUE-0930-BSM190-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1110-BEE160-P2T2",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BSM160-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "TUE-1510-BHS152-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-203"
      },
      {
        "id": "WED-0930-BHS152-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BIT154-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BIT-154",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "ITRC-01"
      },
      {
        "id": "WED-1510-BEE160-P1T1",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1510-BHS152-P2T2",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BHS152-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "THU-1020-BSM190-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "THU-1110-BEE160-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "THU-1200-BSM160-P1T1",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-203"
      },
      {
        "id": "THU-1420-BIT155-P1T1",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BIT-155",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "CL-04"
      },
      {
        "id": "FRI-0930-BIT154-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BIT-154",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "FRI-1020-BSM190-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "FRI-1110-BEE160-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "FRI-1200-BSM160-P2T2",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-203"
      },
      {
        "id": "FRI-1420-BHS152-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "SAT-0930-BIT154-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BIT-154",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "SAT-1020-BSM190-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "SAT-1110-BEE160-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "SAT-1200-BSM160-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      }
    ]
  },
  "B.Tech IT • Sec-B": {
    "section": "B",
    "room": "TL-203",
    "subjects": [
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": "Dr. Priyanka Maurya (PM) / Dr. Rohit Babu (RB) / Lt. K B Sahay (KBS) / Arushi Gupta (AG)"
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": "Shivani Singh (SS, HSSD) / Ausaf Ahamad (AA, HSSD)"
      },
      {
        "code": "BIT-154",
        "name": "Object Oriented Programming with C++",
        "faculty": "Prof. Sarvapal Singh (SPS) + Mr. Dharmesh Sonkar (DS)"
      },
      {
        "code": "BIT-155",
        "name": "Design Thinking for Software Development",
        "faculty": "Ms. Niharika Singh (NiH)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": "Dr. Vinod Baniya (VB) & Miss Disha Gupta (DG)"
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": "Prof. PP Pande (PPP) / Dr. Chote Lal (CL)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BIT154-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BIT-154",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "MON-1020-BSM190-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "MON-1110-BEE160-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "MON-1200-BSM160-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "MON-1420-BIT155-P2T2",
        "day": "Monday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BIT-155",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "ITRC-01"
      },
      {
        "id": "TUE-0930-BIT154-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BIT-154",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "TUE-1020-BSM190-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "TUE-1110-BEE160-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "TUE-1510-BHS152-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BSM160-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "WED-1020-BSM190-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "WED-1110-BEE160-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BEE-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "WED-1510-BSM160-P1T1",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-203"
      },
      {
        "id": "WED-1600-BHS152-P1T1",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-203"
      },
      {
        "id": "THU-0930-BIT154-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BIT-154",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P2/T2",
        "room": "ITRC-02"
      },
      {
        "id": "THU-0930-BIT155-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BIT-155",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "ITRC-01"
      },
      {
        "id": "THU-1110-BEE160-P1T1",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BSM160-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "THU-1510-BHS152-P2T2",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-203"
      },
      {
        "id": "THU-1600-BHS152-ALL",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "FRI-0930-BIT154-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "12:50",
        "subject": "BIT-154",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 4,
        "group": "P1/T1",
        "room": "ITRC-02"
      },
      {
        "id": "FRI-0930-BSM190-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-190",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1110-BEE160-P2T2",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BEE-160",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1420-BHS152-P1T1",
        "day": "Friday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BHS-152",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1510-BSM160-P2T2",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-203"
      },
      {
        "id": "SAT-0930-BHS152-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-203"
      },
      {
        "id": "SAT-1110-BSM190-P1T1",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BSM-190",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      }
    ]
  },
  "B.Tech ME • Sec-A": {
    "section": "A",
    "room": "TL-205",
    "subjects": [
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": "Deepshikha Singh (DS, Guest Faculty, HSSD)"
      },
      {
        "code": "BIT-156",
        "name": "Programming in C",
        "faculty": "Niharika (Nih)"
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": "Kuldeep Kumar (KK)"
      },
      {
        "code": "BME-158",
        "name": "Engineering Innovation & Design",
        "faculty": "Manoj Gupta (MG)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Sajjan Lal (SL) & Mr. Vijay Pratap (VP)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "SPS / AKV / AP / HY / PKB / VS / PS"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BME157A-P1T1",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-157A",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "MON-0930-BSM181-P2T2",
        "day": "Monday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "MON-1420-BME157A-ALL",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "MON-1510-BHS151-ALL",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-0930-BME157A-P2T2",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-157A",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-0930-BSM181-P1T1",
        "day": "Tuesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1420-BME157A-ALL",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-1510-BHS151-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-205"
      },
      {
        "id": "TUE-1510-BIT156-P1T1",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BIT-156",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "TUE-1600-BSM160-P2T2",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-205"
      },
      {
        "id": "WED-0930-BIT156-P2T2",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BIT-156",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "WED-0930-BME158-P1T1",
        "day": "Wednesday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-158",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "WED-1200-BME157A-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-1420-BHS151-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-1510-BSM160-P1T1",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-205"
      },
      {
        "id": "WED-1600-BHS151-P1T1",
        "day": "Wednesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-205"
      },
      {
        "id": "THU-0930-BSM160-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "THU-1020-BSM181-ALL",
        "day": "Thursday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "THU-1110-BIT156-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "THU-1200-BHS151-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "THU-1420-BME158-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BME-158",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BSM160-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "FRI-1020-BSM181-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "FRI-1110-BIT156-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "SAT-0930-BSM160-ALL",
        "day": "Saturday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "SAT-1020-BSM181-ALL",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "SAT-1110-BIT156-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      }
    ]
  },
  "B.Tech ME • Sec-B": {
    "section": "B",
    "room": "TL-205",
    "subjects": [
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": "Deepshikha Singh (DS, Guest Faculty, HSSD)"
      },
      {
        "code": "BIT-156",
        "name": "Programming in C",
        "faculty": "Niharika (Nih)"
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": "Kuldeep Kumar (KK)"
      },
      {
        "code": "BME-158",
        "name": "Engineering Innovation & Design",
        "faculty": "Manoj Gupta (MG)"
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": "Dr. Sajjan Lal (SL) & Nidhi Verma (NV)"
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": "PKB / SKS / AKP / RT / SPS / AKV / AS"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM181-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "MON-1020-BSM160-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "MON-1110-BIT156-ALL",
        "day": "Monday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "MON-1200-BHS151-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-0930-BSM181-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-1020-BSM160-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-1110-BIT156-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "TUE-1200-BHS151-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-0930-BSM181-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-181",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-1020-BSM160-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-1110-BIT156-ALL",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "WED-1420-BSM181-P2T2",
        "day": "Wednesday",
        "start": "14:20",
        "end": "16:00",
        "subject": "BSM-181",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BME157A-P1T1",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-157A",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "THU-0930-BME158-P2T2",
        "day": "Thursday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-158",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "THU-1420-BME157A-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "THU-1510-BHS151-P1T1",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-205"
      },
      {
        "id": "THU-1600-BSM160-P1T1",
        "day": "Thursday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-205"
      },
      {
        "id": "FRI-0930-BME157A-P2T2",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-157A",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-0930-BSM181-P1T1",
        "day": "Friday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BSM-181",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1200-BHS151-ALL",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BHS-151",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "FRI-1420-BME157A-ALL",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      },
      {
        "id": "FRI-1510-BHS151-P2T2",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BHS-151",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-205"
      },
      {
        "id": "FRI-1510-BIT156-P1T1",
        "day": "Friday",
        "start": "15:10",
        "end": "16:50",
        "subject": "BIT-156",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "FRI-1600-BSM160-P2T2",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BSM-160",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-205"
      },
      {
        "id": "SAT-0930-BIT156-P2T2",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BIT-156",
        "type": "P2 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P2/T2",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-0930-BME158-P1T1",
        "day": "Saturday",
        "start": "09:30",
        "end": "11:10",
        "subject": "BME-158",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
      },
      {
        "id": "SAT-1200-BME157A-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BME-157A",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-205"
      }
    ]
  },
  "BBA • Sec-A": {
    "section": "A",
    "room": "TL-113",
    "subjects": [
      {
        "code": "BBA-155",
        "name": "Basics of Managerial Economics",
        "faculty": "Dr. Vivaswan Singh (VS) / Ms. Shivangi Yadav (SY)"
      },
      {
        "code": "BBA-156",
        "name": "Basics of Marketing",
        "faculty": "Dr. Sonia Bhatt (SB) / Ms. Kumari Surabhi (KUS)"
      },
      {
        "code": "BBA-157",
        "name": "Human Behavior and Organization",
        "faculty": "BKP / ST"
      },
      {
        "code": "BIT-159",
        "name": "Fundamental of Computer Applications",
        "faculty": "Dr. Kumud Patel (KP)"
      },
      {
        "code": "BSM-145",
        "name": "Environmental Studies",
        "faculty": "Dr. Preeti (P)"
      },
      {
        "code": "AUC-110",
        "name": "Logical Research",
        "faculty": "Dr. M. Osama (MO)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BSM145-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1020-BBA155-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1200-BBA156-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "MON-1420-BIT159-P1T1",
        "day": "Monday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BIT-159",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-113"
      },
      {
        "id": "MON-1510-BBA157-ALL",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-0930-BSM145-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1020-BBA157-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1200-BBA156-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "TUE-1420-BIT159-P2T2",
        "day": "Tuesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BIT-159",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-113"
      },
      {
        "id": "TUE-1510-BBA156-P1T1",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BBA-156",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-113"
      },
      {
        "id": "WED-0930-BSM145-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1020-BBA157-P1T1",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-157",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-113"
      },
      {
        "id": "WED-1200-BBA156-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "WED-1420-BBA157-ALL",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-0930-BBA155-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1110-BBA155-P1T1",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BBA-155",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-113"
      },
      {
        "id": "THU-1200-BIT159-ALL",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "THU-1420-BBA157-P2T2",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BBA-157",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-113"
      },
      {
        "id": "THU-1510-BSM145-P1T1",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-145",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-113"
      },
      {
        "id": "FRI-0930-BBA155-ALL",
        "day": "Friday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "FRI-1020-AUC110-ALL",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "AUC-110",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "FRI-1110-BBA155-P2T2",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BBA-155",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-113"
      },
      {
        "id": "FRI-1200-BIT159-ALL",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "FRI-1420-BSM145-P2T2",
        "day": "Friday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BSM-145",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-113"
      },
      {
        "id": "SAT-1020-BBA156-P2T2",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-156",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-113"
      },
      {
        "id": "SAT-1110-AUC110-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "AUC-110",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      },
      {
        "id": "SAT-1200-BIT159-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-113"
      }
    ]
  },
  "BBA • Sec-B": {
    "section": "B",
    "room": "TL-114",
    "subjects": [
      {
        "code": "BBA-155",
        "name": "Basics of Managerial Economics",
        "faculty": "Dr. Vivaswan Singh (VS) / Ms. Shivangi Yadav (SY)"
      },
      {
        "code": "BBA-156",
        "name": "Basics of Marketing",
        "faculty": "Dr. Indal Kumar (IK) / Dr. Prashant Tripathi (PT)"
      },
      {
        "code": "BBA-157",
        "name": "Human Behavior and Organization",
        "faculty": "Dr. Asim Hasan (AH) / Ms. Akanksha Jaiswal (AKJ)"
      },
      {
        "code": "BIT-159",
        "name": "Fundamental of Computer Applications",
        "faculty": "Dr. Kumud Patel (KP)"
      },
      {
        "code": "BSM-145",
        "name": "Environmental Studies",
        "faculty": "Dr. Nirmala Kumari (N)"
      },
      {
        "code": "AUC-110",
        "name": "Logical Research",
        "faculty": "Dr. Kalpana Singh (KS)"
      }
    ],
    "slots": [
      {
        "id": "MON-0930-BBA156-ALL",
        "day": "Monday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "MON-1020-BBA157-ALL",
        "day": "Monday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "MON-1200-BBA155-ALL",
        "day": "Monday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "MON-1510-BSM145-P1T1",
        "day": "Monday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-145",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-114"
      },
      {
        "id": "MON-1600-BIT159-P1T1",
        "day": "Monday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BIT-159",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-114"
      },
      {
        "id": "TUE-0930-BBA156-ALL",
        "day": "Tuesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "TUE-1020-BBA157-ALL",
        "day": "Tuesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "TUE-1110-BIT159-ALL",
        "day": "Tuesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "TUE-1200-BBA155-ALL",
        "day": "Tuesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "TUE-1510-BSM145-P2T2",
        "day": "Tuesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-145",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-114"
      },
      {
        "id": "TUE-1600-BIT159-P2T2",
        "day": "Tuesday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BIT-159",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-114"
      },
      {
        "id": "WED-0930-BBA156-ALL",
        "day": "Wednesday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-156",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "WED-1020-BIT159-ALL",
        "day": "Wednesday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "WED-1110-BBA157-P1T1",
        "day": "Wednesday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BBA-157",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-114"
      },
      {
        "id": "WED-1200-BBA155-ALL",
        "day": "Wednesday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-155",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "WED-1420-BBA155-P1T1",
        "day": "Wednesday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BBA-155",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-114"
      },
      {
        "id": "WED-1510-AUC110-ALL",
        "day": "Wednesday",
        "start": "15:10",
        "end": "16:00",
        "subject": "AUC-110",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "THU-0930-BBA157-ALL",
        "day": "Thursday",
        "start": "09:30",
        "end": "10:20",
        "subject": "BBA-157",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "THU-1110-BSM145-ALL",
        "day": "Thursday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "THU-1200-BBA157-P2T2",
        "day": "Thursday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BBA-157",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-114"
      },
      {
        "id": "THU-1420-BIT159-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BIT-159",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "THU-1510-BBA156-P1T1",
        "day": "Thursday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BBA-156",
        "type": "T1 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P1/T1",
        "room": "TL-114"
      },
      {
        "id": "FRI-1020-BBA155-P2T2",
        "day": "Friday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-155",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-114"
      },
      {
        "id": "FRI-1110-BSM145-ALL",
        "day": "Friday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "FRI-1200-AUC110-ALL",
        "day": "Friday",
        "start": "12:00",
        "end": "12:50",
        "subject": "AUC-110",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      },
      {
        "id": "SAT-1020-BBA156-P2T2",
        "day": "Saturday",
        "start": "10:20",
        "end": "11:10",
        "subject": "BBA-156",
        "type": "T2 Tutorial",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": "P2/T2",
        "room": "TL-114"
      },
      {
        "id": "SAT-1110-BSM145-ALL",
        "day": "Saturday",
        "start": "11:10",
        "end": "12:00",
        "subject": "BSM-145",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-114"
      }
    ]
  }
};

export const DEFAULT_ZONES: Record<string, GeofenceZone> = {
      'TL-205': { id: 'TL-205', name: 'Classroom TL-205', desc: 'Main Lecture & Tutorial Hall (Section B)', lat: null, lng: null, radius: 60 },
      'PHYSICS-LAB': { id: 'PHYSICS-LAB', name: 'Physics Lab', desc: 'BSM-181 Practical Laboratory', lat: null, lng: null, radius: 60 },
      'CAD-LAB': { id: 'CAD-LAB', name: 'CAD Lab (AutoCAD)', desc: 'BME-157 Engineering Graphics Lab', lat: null, lng: null, radius: 60 },
      'COMP-LAB': { id: 'COMP-LAB', name: 'Computer Lab (C Lab)', desc: 'BIT-156 Programming in C Lab', lat: null, lng: null, radius: 60 },
      'WORKSHOP-LAB': { id: 'WORKSHOP-LAB', name: 'Workshop / Innovation Lab', desc: 'Legacy workshop zone', lat: null, lng: null, radius: 60 },
      'CLASSROOM': { id: 'CLASSROOM', name: 'Assigned Classroom', desc: 'Set the GPS location for the classroom shown in your weekly routine.', lat: null, lng: null, radius: 60 },
      'PRACTICAL-LAB': { id: 'PRACTICAL-LAB', name: 'Practical Lab', desc: 'Set the GPS location for the practical / lab venue shown in your weekly routine.', lat: null, lng: null, radius: 60 }
    };
