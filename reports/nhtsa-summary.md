# NHTSA summary

Pulled 2026-10-11 from [api.nhtsa.gov](https://api.nhtsa.gov).

**How to read this.** Each year is scored only against the same model's other years in the catalog. The score weights a complaint 1, plus 2 for a crash or fire, plus 3 for injuries or deaths. Complaints in a component that has a recall count half, because a free fix exists. A year is flagged *watch* at 1.4× the model's median score, or *avoid* at 2×, with an absolute floor so a handful of complaints can't trigger a flag. Models with fewer than three years can't be scored. Launch and final years often sell less, so read flags as a prompt to look closer, not a verdict.

## Highest raw complaint counts

These are not comparable across models: popular cars collect more complaints simply because more were sold.

1. Honda Accord 2018: 1890
2. Honda Accord 2013: 1423
3. Ford Fusion 2017: 1111
4. Kia Optima 2015: 1009
5. Honda Accord 2014: 981

## Check these

- Kia Cadenza 2020: no complaints under any matching name. Either none were filed, or NHTSA uses a different name (then add `sourceNames.nhtsa`).
- Toyota Camry 2014: only 14 complaints under CAMRY, far below this model's other years. Probably missing from NHTSA's API; left out of scoring.

## By model

### Buick Regal

Complaints counted within 5 year(s) of each model year. Cars: regal14, regal11, regalsb, regalgs.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2011 | avoid | 2.72× | 280 | 19 | 4 | engine (108), electrical system (75), power train (39) | Not Rated |
| 2012 | good | 0.79× | 92 | 6 | 7 | exterior lighting (33), engine (21), electrical system (18) | 5 |
| 2013 | good | 1.28× | 91 | 9 | 6 | exterior lighting (37), electrical system (36), power train (9) | 5 |
| 2014 | good | 1× | 38 | 2 | 2 | engine (9), power train (6), electrical system (6) | 5 |
| 2015 | good | 1.02× | 33 | 3 | 0 | engine (9), exterior lighting (8), electrical system (5) | 5 |
| 2016 | good | 0.57× | 41 | 1 | 1 | steering (10), exterior lighting (6), electrical system (6) | 5 |
| 2017 | good | 0.17× | 20 | 2 | 0 | service brakes (12), hydraulic (7), electrical system (3) | 5 |
| 2018 | good | 1.15× | 19 | 5 | 3 | service brakes (8), engine (5), electrical system (3) | Not Rated |
| 2019 | good | 0.4× | 19 | 0 | 3 | electrical system (7), power train (6), engine (3) | Not Rated |
| 2020 | good | 0.09× | 2 | 0 | 2 | electrical system (1), tires (1) | Not Rated |

### Buick LaCrosse

Complaints counted within 5 year(s) of each model year. Cars: lacrosse.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2017 | avoid | 4× | 36 | 0 | 2 | electrical system (11), power train (9), engine (5) | 5 |
| 2018 | good | 1× | 12 | 0 | 3 | electrical system (5), engine (4), power train (3) | 5 |
| 2019 | good | 0.6× | 6 | 0 | 2 | engine (3), fuel/propulsion system (1), electrical system (1) | 5 |

### Cadillac CTS

Complaints counted within 5 year(s) of each model year. Cars: cts.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2014 | avoid | 2.48× | 146 | 5 | 6 | power train (84), suspension (17), steering (13) | Not Rated/5 |
| 2015 | good | 1.45× | 49 | 4 | 3 | power train (20), service brakes (8), suspension (5) | 5 |
| 2016 | good | 1× | 31 | 2 | 4 | electrical system (10), power train (9), steering (4) | 5 |
| 2017 | good | 0.65× | 27 | 1 | 2 | power train (9), steering (8), wheels (3) | 5 |
| 2018 | good | 0.26× | 8 | 1 | 2 | power train (3), electrical system (3), air bags (1) | 5 |
| 2019 | good | 0.39× | 10 | 0 | 0 | power train (3), engine (2), engine and engine cooling (1) | 5 |

### Chevrolet Impala

Complaints counted within 5 year(s) of each model year. Cars: impala16, impala14.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2014 | avoid | 2.27× | 636 | 27 | 12 | electrical system (221), steering (140), electronic stability control (esc) (104) | 5 |
| 2015 | watch | 1.98× | 300 | 22 | 3 | electrical system (96), steering (44), lane departure (42) | 5 |
| 2016 | good | 1.14× | 111 | 13 | 0 | electrical system (30), engine (21), power train (16) | 5 |
| 2017 | good | 1× | 116 | 9 | 0 | engine (21), air bags (17), electrical system (15) | 5 |
| 2018 | good | 0.58× | 59 | 6 | 1 | power train (11), electrical system (11), service brakes (8) | 5 |
| 2019 | good | 0.34× | 28 | 5 | 1 | electrical system (9), air bags (5), power train (5) | 5 |
| 2020 | good | 0.16× | 15 | 3 | 0 | electrical system (3), steering (3), fuel/propulsion system (2) | 5 |

### Chevrolet Malibu

Complaints counted within 5 year(s) of each model year. Cars: malibu.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2016 | good | 1× | 861 | 28 | 9 | engine (310), electrical system (233), power train (174) | 5 |
| 2017 | good | 1.07× | 725 | 22 | 4 | engine (256), electrical system (172), power train (144) | 5 |
| 2018 | good | 0.89× | 700 | 29 | 6 | engine (281), electrical system (192), power train (171) | 5 |

### Ford Fusion

Complaints counted within 5 year(s) of each model year. Cars: fusion, fusionsport.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2017 | avoid | 2.16× | 1111 | 47 | 4 | engine (395), power train (313), engine and engine cooling (133) | 5 |
| 2018 | good | 0.6× | 442 | 10 | 2 | engine (205), power train (106), engine and engine cooling (88) | 5 |
| 2019 | good | 1× | 378 | 9 | 3 | engine (161), electrical system (82), power train (74) | 5 |
| 2020 | good | 0.68× | 183 | 13 | 3 | power train (67), engine (52), electrical system (38) | 5 |

### Ford Taurus

Complaints counted within 5 year(s) of each model year. Cars: sho.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2013 | avoid | 5.25× | 590 | 31 | 9 | steering (296), fuel/propulsion system (98), engine (71) | 5 |
| 2014 | avoid | 3.89× | 235 | 16 | 5 | steering (67), fuel/propulsion system (55), electrical system (30) | 5 |
| 2015 | avoid | 4.13× | 279 | 15 | 6 | back over prevention (60), fuel/propulsion system (53), steering (51) | 5 |
| 2016 | good | 1× | 82 | 5 | 4 | back over prevention (26), engine (12), steering (9) | 5 |
| 2017 | good | 0.63× | 44 | 1 | 4 | electrical system (11), structure (7), engine (4) | 5 |
| 2018 | good | 0.54× | 50 | 4 | 4 | back over prevention (13), structure (11), suspension (7) | 5 |
| 2019 | good | 0.25× | 17 | 2 | 2 | back over prevention (8), lane departure (2), engine and engine cooling (2) | 5 |

### Genesis G80

Complaints counted within 5 year(s) of each model year. Cars: g80.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2017 | good | 1× | 66 | 3 | 2 | electrical system (22), engine (17), power train (9) | 5 |
| 2018 | good | 1.14× | 95 | 8 | 6 | electrical system (22), steering (15), engine (11) | 5 |
| 2019 | good | 0.53× | 27 | 2 | 3 | electrical system (8), engine (5), service brakes (4) | 5 |
| 2020 | good | 0× | 1 | 0 | 2 | power train (1) | 5 |

### Honda Accord

Complaints counted within 5 year(s) of each model year. Cars: accord16, accord13, accord11, accord18.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2011 | good | 0.43× | 296 | 44 | 9 | air bags (115), seats (38), engine (25) | 5/Not Rated |
| 2012 | good | 0.92× | 380 | 64 | 8 | seats (64), air bags (58), steering (51) | 5/Not Rated |
| 2013 | avoid | 2.02× | 1423 | 86 | 5 | steering (499), electrical system (416), engine (179) | 5 |
| 2014 | good | 1.32× | 981 | 70 | 4 | electrical system (378), engine (179), steering (142) | 5 |
| 2015 | good | 0.95× | 601 | 47 | 5 | electrical system (237), engine (106), steering (78) | 5 |
| 2016 | good | 1.17× | 609 | 41 | 4 | electrical system (199), exterior lighting (128), engine (44) | 5 |
| 2017 | good | 1× | 538 | 50 | 3 | electrical system (154), engine (62), fuel/propulsion system (55) | 5 |
| 2018 | avoid | 2.25× | 1890 | 55 | 6 | engine (557), forward collision avoidance (339), fuel/propulsion system (308) | 5 |
| 2019 | good | 0.91× | 693 | 35 | 6 | engine (183), forward collision avoidance (154), fuel/propulsion system (113) | 5 |
| 2020 | good | 0.65× | 363 | 18 | 5 | forward collision avoidance (103), engine (72), service brakes (57) | 5 |

### Hyundai Genesis

Complaints counted within 5 year(s) of each model year. Cars: genesis.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2013 | too few years | –× | 195 | 22 | 0 | engine (66), service brakes (57), electrical system (29) | Not Rated |
| 2014 | too few years | –× | 23 | 4 | 0 | engine (7), vehicle speed control (5), electrical system (4) | Not Rated |

### Kia Cadenza

Complaints counted within 5 year(s) of each model year. Cars: cadenza.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2017 | avoid | 12× | 32 | 5 | 2 | engine (11), electrical system (6), fuel/propulsion system (5) | Not Rated |
| 2018 | good | 1× | 7 | 0 | 1 | engine (5), air bags (1) | Not Rated |
| 2019 | good | 1× | 5 | 0 | 1 | engine (2), tires (1), steering (1) | Not Rated |
| 2020 | good | 0× | 0 | 0 | 0 |  | – |

### Kia Stinger

Complaints counted within 5 year(s) of each model year. Cars: stinger2, stingergt.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2018 | good | 1× | 69 | 6 | 4 | engine (23), electrical system (11), fuel/propulsion system (10) | Not Rated |
| 2019 | good | 1.17× | 44 | 4 | 3 | engine (12), service brakes (11), electrical system (9) | Not Rated |
| 2020 | good | 0.29× | 16 | 1 | 6 | fuel/propulsion system (6), electrical system (6), engine (5) | 5 |
| 2021 | good | 0.54× | 17 | 1 | 5 | service brakes (6), engine (4), fuel/propulsion system (3) | 5 |

### Kia Optima

Complaints counted within 5 year(s) of each model year. Cars: optima.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2015 | avoid | 2.35× | 1009 | 105 | 4 | engine (622), electrical system (135), service brakes (90) | 5 |
| 2016 | watch | 1.51× | 757 | 48 | 5 | engine (425), electrical system (104), power train (73) | 5 |
| 2017 | good | 0.56× | 256 | 13 | 3 | engine (164), electrical system (25), power train (21) | 5 |
| 2018 | good | 0.93× | 232 | 21 | 2 | engine (131), electrical system (33), power train (18) | 5 |
| 2019 | good | 1× | 211 | 26 | 1 | engine (91), forward collision avoidance (36), electrical system (23) | 5 |
| 2020 | good | 0.6× | 150 | 10 | 0 | engine (101), power train (27), electrical system (14) | 5 |

### Lexus ES

Complaints counted within 5 year(s) of each model year. Cars: es350.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2013 | avoid | 2.55× | 50 | 7 | 1 | service brakes (10), electrical system (8), vehicle speed control (8) | 5 |
| 2014 | good | 1× | 32 | 6 | 1 | electrical system (9), service brakes (7), engine (4) | 5 |
| 2015 | good | 0.55× | 21 | 3 | 1 | electrical system (5), service brakes (4), forward collision avoidance (2) | 5 |
| 2016 | good | 0.82× | 30 | 3 | 1 | service brakes (5), engine (3), air bags (3) | 5 |
| 2017 | watch | 1.86× | 25 | 8 | 1 | service brakes (3), structure (3), visibility/wiper (3) | 5 |
| 2018 | good | 0.41× | 10 | 2 | 2 | vehicle speed control (2), structure (2), service brakes (1) | 5 |

### Lexus GS

Complaints counted within 5 year(s) of each model year. Cars: gs350.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2013 | good | 1.21× | 42 | 8 | 0 | service brakes (8), steering (7), structure (6) | Not Rated |
| 2014 | good | 1× | 20 | 6 | 0 | steering (5), fuel/propulsion system (3), engine (3) | Not Rated |
| 2015 | good | 0.26× | 18 | 2 | 0 | steering (6), electrical system (3), service brakes (2) | Not Rated |

### Lincoln MKZ

Complaints counted within 5 year(s) of each model year. Cars: mkz.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2017 | watch | 1.76× | 140 | 12 | 4 | engine (75), power train (24), service brakes (15) | 5 |
| 2018 | good | 1× | 35 | 2 | 2 | engine (12), power train (9), engine and engine cooling (3) | 5 |
| 2019 | good | 0.41× | 21 | 3 | 1 | engine (8), steering (3), electrical system (3) | 5 |
| 2020 | good | 0× | 2 | 0 | 1 | steering (1) | 5 |

### Mazda Mazda6

Complaints counted within 5 year(s) of each model year. Cars: m6turbo, m6v6.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2009 | watch | 1.66× | 386 | 11 | 10 | structure (123), suspension (76), air bags (75) | Not Rated |
| 2010 | watch | 1.83× | 225 | 7 | 9 | structure (60), air bags (54), suspension (43) | Not Rated |
| 2011 | good | 1.02× | 135 | 9 | 6 | suspension (50), structure (30), air bags (28) | Not Rated |
| 2012 | watch | 1.49× | 99 | 7 | 6 | air bags (30), exterior lighting (28), structure (12) | 4 |
| 2013 | good | 0.34× | 23 | 2 | 4 | suspension (5), service brakes (5), air bags (4) | 4 |
| 2018 | good | 1× | 58 | 2 | 2 | engine (32), power train (9), fuel/propulsion system (4) | 5 |
| 2019 | good | 0.17× | 6 | 0 | 1 | engine (1), forward collision avoidance (1), electrical system (1) | 5 |
| 2020 | good | 0.09× | 2 | 0 | 0 | service brakes (1), engine (1), structure (1) | 5 |
| 2021 | good | 0.72× | 17 | 0 | 0 | engine (13), visibility/wiper (2), back over prevention (1) | 5 |

### Pontiac G8

Complaints counted within 5 year(s) of each model year. Cars: g8.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2008 | too few years | –× | 71 | 3 | 4 | air bags (25), electrical system (14), suspension (10) | Not Rated |
| 2009 | too few years | –× | 144 | 9 | 4 | air bags (69), electrical system (20), suspension (20) | Not Rated |

### Subaru Legacy

Complaints counted within 5 year(s) of each model year. Cars: legacy.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2015 | watch | 1.46× | 160 | 18 | 3 | electrical system (37), visibility/wiper (36), engine (23) | 5 |
| 2016 | good | 0.96× | 147 | 9 | 3 | electrical system (51), visibility/wiper (17), steering (16) | 5 |
| 2017 | good | 1× | 119 | 11 | 2 | visibility/wiper (33), electrical system (30), steering (9) | 5 |
| 2018 | good | 0.73× | 117 | 9 | 3 | electrical system (40), visibility/wiper (25), engine (10) | 5 |
| 2019 | good | 1× | 123 | 3 | 3 | visibility/wiper (49), electrical system (35), engine (6) | 5 |

### Toyota Camry

Complaints counted within 5 year(s) of each model year. Cars: camry12, camry15, camry18.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2012 | watch | 1.62× | 645 | 108 | 2 | power train (146), air bags (83), vehicle speed control (73) | 5 |
| 2013 | good | 1× | 301 | 49 | 2 | power train (67), vehicle speed control (38), air bags (37) | 5 |
| 2014 | data gap | –× | 14 | 1 | 3 | electrical system (6), power train (6), air bags (2) | 5 |
| 2015 | good | 0.71× | 271 | 36 | 1 | steering (105), service brakes (39), power train (36) | 5 |
| 2016 | good | 0.71× | 189 | 44 | 2 | air bags (31), steering (25), vehicle speed control (22) | 5 |
| 2017 | good | 0.58× | 148 | 35 | 3 | air bags (24), electrical system (23), service brakes (21) | 5 |
| 2018 | avoid | 2.14× | 747 | 52 | 8 | power train (198), service brakes (164), engine (135) | 5 |
| 2019 | good | 1.01× | 397 | 23 | 6 | power train (113), engine (80), fuel/propulsion system (64) | 5 |
| 2020 | good | 0.67× | 274 | 17 | 3 | electrical system (67), engine (60), air bags (48) | 5 |

### Toyota Avalon

Complaints counted within 5 year(s) of each model year. Cars: avalon.

| Year | Flag | Score vs median | Complaints (all time) | Severe | Recalls | Top components | Overall stars |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2013 | avoid | 3.35× | 160 | 21 | 4 | structure (27), vehicle speed control (25), visibility/wiper (21) | 5 |
| 2014 | watch | 1.96× | 96 | 9 | 4 | forward collision avoidance (18), structure (12), electrical system (11) | 5 |
| 2015 | good | 0.94× | 53 | 8 | 2 | service brakes (15), forward collision avoidance (10), air bags (8) | 5 |
| 2016 | good | 0.71× | 23 | 3 | 3 | air bags (4), engine (4), electrical system (3) | 5 |
| 2017 | good | 1× | 14 | 7 | 2 | engine (6), vehicle speed control (3), electrical system (2) | 5 |
| 2018 | good | 0.81× | 24 | 7 | 2 | air bags (6), steering (4), fuel/propulsion system (3) | 5 |
