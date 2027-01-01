#!/usr/bin/env python3
"""Builds foods-world.2.json from the USDA's own file (public domain), with its typical serving for each food.

Get FoodData_Central_survey_food_json_2024-10-31.zip from https://fdc.nal.usda.gov/download-datasets and unzip it, then:
  python3 -I tools/world-foods.py <surveyDownload.json> <foods-world.2.json>

Each row: name, kcal, protein, carbs, fat (per 100 g), typical serving g ("Quantity not specified" in the USDA file: what
people usually eat), 1 cup g (0 when it has none), 1 piece g (0 when it isn't counted), piece name, fibre (per 100 g).
Version 1 used one portion for all of these, often the wrong one: a burrito was a cup of burrito (120 g, not 220 g)."""
import json, re, sys
IDS = {1008: 'k', 1003: 'p', 1005: 'c', 1004: 'f', 1079: 'fi'}
SKIP = re.compile(r'^(baby|infant)|baby food|infant formula|human milk|from school|school (lunch|cafeteria)|^topping from|^breast milk|for use (with|on|as|in)', re.I)
PIECE = re.compile(r'^1 (?!cup|fl oz|oz|tablespoon|teaspoon|cubic|surface|inch|pound|package|pouch|packet|can|bottle|jar|tub|box|bag|container|individual|dipping|recipe|order|meal|order|serving|scoop|large single|medium single|small single|single serving|100 calorie|guideline|drink|small drink|medium drink|large drink)(.+)$', re.I)
RANK = [r'regular', r'medium', r'any size', r'^item', r'^(slice|piece|sandwich|egg|link|patty|fillet|roll|wing|nugget)']
def label(s):
    s = re.sub(r'\(.*?\)', '', s); s = re.sub(r',? ?(any size|NFS|NS as to size|regular/large|small/regular|small or regular|medium|regular|any cut).*$', '', s, flags=re.I)
    return re.sub(r'^(regular|medium|small/regular|small/individual|item,?)\s*', '', s.strip(), flags=re.I).split(',')[0].strip().lower()
def piece(o):
    best = None
    if any(re.match(r'1 fl oz', d) for d, g in o): return 0, ''  # a drink isn't counted in pieces
    for i, (d, g) in enumerate(o):
        m = PIECE.match(d)
        if not m or re.search(r'miniature|mini|bite size|cocktail|small(?!/)|large|extra|thin|thick|surface|silver|100 calorie|\bking|footlong|jumbo|whole|pizza \(|personal', d, re.I) and not re.search(r'small/regular|regular/large|regular or|medium or', d, re.I): continue
        r = next((n for n, p in enumerate(RANK) if re.search(p, m.group(1), re.I)), 9)
        if best is None or r < best[0]: best = (r, i, g, label(m.group(1)))
    return (best[2], best[3]) if best and not (best[3] == 'slice' and best[2] < 15) else (0, '')
rows = []
for x in json.load(open(sys.argv[1]))['SurveyFoods']:
    if SKIP.search(x['description']): continue
    n = {IDS[q['nutrient']['id']]: q.get('amount') for q in x['foodNutrients'] if q['nutrient']['id'] in IDS}
    if n.get('k') is None: continue
    ps = sorted(x['foodPortions'], key=lambda p: p.get('sequenceNumber') or 0)
    typ = next((p['gramWeight'] for p in ps if p.get('portionDescription') == 'Quantity not specified'), 0)
    o = [(p.get('portionDescription') or '', p['gramWeight']) for p in ps]
    cup = next((g for d, g in o if re.match(r'1 cup', d)), 0)
    pg, pl = piece(o)
    r = lambda v: round(v or 0, 1); num = lambda v: int(v) if v == int(v) else v
    rows.append([x['description'], round(n['k']), num(r(n['p'])), num(r(n['c'])), num(r(n['f'])), num(round(typ or cup or pg or 100, 1)), num(round(cup, 1)), num(round(pg, 1)), pl, num(r(n['fi']))])
json.dump({'src': 'USDA FoodData Central, FNDDS 2021-2023 (public domain)', 'n': len(rows), 'f': rows}, open(sys.argv[2], 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(rows), 'foods')
