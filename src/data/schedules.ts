import type { BranchSchedule, GeofenceZone } from "../types/attendance";

export const SCHEDULES_BY_BRANCH_SECTION: Record<string, BranchSchedule> = {
  "B.Tech CE • Sec-A": {
    "section": "A",
    "room": "TL-206",
    "subjects": [
      {
        "code": "BCE-161",
        "name": "Building Planning and Drawing",
        "faculty": ""
      },
      {
        "code": "BCE-162",
        "name": "Design Thinking in Civil Engineering",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
  "B.Tech CHE • Sec-A": {
    "section": "A",
    "room": "TL-110",
    "subjects": [
      {
        "code": "BCH-124",
        "name": "Creativity for Chemical Engineers",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basics of Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "id": "THU-1420-BHS152-ALL",
        "day": "Thursday",
        "start": "14:20",
        "end": "15:10",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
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
        "id": "FRI-1510-BSM160-ALL",
        "day": "Friday",
        "start": "15:10",
        "end": "16:00",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
        "room": "TL-110"
      },
      {
        "id": "FRI-1600-BHS152-ALL",
        "day": "Friday",
        "start": "16:00",
        "end": "16:50",
        "subject": "BHS-152",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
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
        "id": "SAT-1200-BSM160-ALL",
        "day": "Saturday",
        "start": "12:00",
        "end": "12:50",
        "subject": "BSM-160",
        "type": "Lecture",
        "zoneId": "CLASSROOM",
        "baseCredits": 1,
        "group": null,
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
        "faculty": ""
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
      }
    ],
    "slots": [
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
        "faculty": ""
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BCS-162",
        "name": "Design Thinking in Information & Understanding",
        "faculty": ""
      },
      {
        "code": "BEE-160",
        "name": "Basic Electrical Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": ""
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": ""
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": ""
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BEC-157",
        "name": "Electronic Workshop",
        "faculty": ""
      },
      {
        "code": "BEC-170",
        "name": "Design Thinking in Electronics & Communication Engineering",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values (UHV)",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BEE-159",
        "name": "Basics of Electrical Machines & Protective Equipments",
        "faculty": ""
      },
      {
        "code": "BEE-161",
        "name": "Design Thinking in Electrical Systems",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
      }
    ],
    "slots": [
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
        "faculty": ""
      },
      {
        "code": "BEE-159",
        "name": "Basics of Electrical Machines & Protective Equipments",
        "faculty": ""
      },
      {
        "code": "BEE-161",
        "name": "Design Thinking in Electrical Systems",
        "faculty": ""
      },
      {
        "code": "BHS-151",
        "name": "Universal Human Values: Understanding Harmony",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "id": "FRI-1110-BCS160-P1T1",
        "day": "Friday",
        "start": "11:10",
        "end": "12:50",
        "subject": "BCS-160",
        "type": "P1 Practical",
        "zoneId": "PRACTICAL-LAB",
        "baseCredits": 2,
        "group": "P1/T1",
        "room": "Practical Lab"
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
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BIT-154",
        "name": "Object Oriented Programming with C++",
        "faculty": ""
      },
      {
        "code": "BIT-155",
        "name": "Design Thinking for Software Development",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BHS-152",
        "name": "Technical Writing and Professional communication",
        "faculty": ""
      },
      {
        "code": "BIT-154",
        "name": "Object Oriented Programming with C++",
        "faculty": ""
      },
      {
        "code": "BIT-155",
        "name": "Design Thinking for Software Development",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics II",
        "faculty": ""
      },
      {
        "code": "BSM-190",
        "name": "Environmental Science and Green Chemistry",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BIT-156",
        "name": "Programming in C",
        "faculty": ""
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": ""
      },
      {
        "code": "BME-158",
        "name": "Engineering Innovation & Design",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
        "faculty": ""
      },
      {
        "code": "BIT-156",
        "name": "Programming in C",
        "faculty": ""
      },
      {
        "code": "BME-157A",
        "name": "Engineering Graphics with AutoCAD",
        "faculty": ""
      },
      {
        "code": "BME-158",
        "name": "Engineering Innovation & Design",
        "faculty": ""
      },
      {
        "code": "BSM-160",
        "name": "Engineering Mathematics - II",
        "faculty": ""
      },
      {
        "code": "BSM-181",
        "name": "Engineering Physics",
        "faculty": ""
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
