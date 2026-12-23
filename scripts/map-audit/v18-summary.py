"""Run after capture.cjs on 49b6b17 and V18 respectively.
python3 scripts/map-audit/v18-summary.py /tmp/v17-capture /tmp/v18-capture
The two arguments are capture stems, not paths to packed games.
"""
import csv
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / 'docs/map-evidence'
PARTIAL = 'partial-or-conflicting'


def read_rows(path):
    with path.open(newline='', encoding='utf-8-sig') as stream:
        return {row['cell']: row for row in csv.DictReader(stream)}


def capture(stem, tag, work):
    subprocess.run([sys.executable, str(ROOT/'scripts/map-audit/coverage.py'),
                    work, stem, tag], check=True, stdout=subprocess.DEVNULL)
    stats = json.loads((work/f'coverage-{tag}-summary.json').read_text())
    if any(stats['nonMeshPixelsDiscarded'].values()):
        raise ValueError('Invalid rendered mesh IDs')
    return read_rows(work/f'coverage-{tag}-grid.csv'), stats


def compare(before, after, cells):
    size = sum(int(before[c]['eligibleSamples']) for c in cells)
    old, new = [sum(int(grid[c]['evidenceSamples']) for c in cells) for grid in (before, after)]
    passed = [sum(grid[c]['status'] == 'sampled-overlap' for c in cells) for grid in (before, after)]
    return dict(eligible_cells=len(cells), v17_passed=passed[0], v18_passed=passed[1],
                eligible_samples=size, v17_matched_samples=old, v18_matched_samples=new,
                matched_delta=new-old, v17_percent=round(old*100/size, 5),
                v18_percent=round(new*100/size, 5), delta_pp=round((new-old)*100/size, 5))


def dtar(tier):
    report = json.loads(subprocess.check_output(
        ['node', 'scripts/qa/dtar-replay.mjs', tier], cwd=ROOT))
    if (report['paired'] != 436 or report['anyTerrainAboveRoad'] or
            report['maxAbsSoleTop'] >= .012 or report['groundStats']['dtarRoadEdge']['capped']):
        raise ValueError(f'DTAR contact regression in {tier}')
    return {k: report[k] for k in ('total', 'paired', 'moverComparisons',
                                   'anyTerrainAboveRoad', 'maxAbsSoleTop')}


def main(v17, v18):
    ledger = read_rows(EVIDENCE/'V17-grid-remaining.csv')
    frozen = json.loads((EVIDENCE/'V17-grid-summary.json').read_text())
    with tempfile.TemporaryDirectory() as name:
        work = Path(name)
        for file in ('campus-schematic-features.json', 'campus-schematic-mask.png'):
            shutil.copy(EVIDENCE/file, work)
        before, base = capture(v17, 'v17', work)
        after, stats = capture(v18, 'v18', work)
    if (len(after) != 247 or before.keys() != after.keys() or
            base['sourcePdfSha256'] != frozen['source_pdf_sha256'] or
            any(before[c]['eligibleSamples'] != after[c]['eligibleSamples'] for c in before)):
        raise ValueError('Official reference or sampling domain changed')
    eligible = [c for c in before if int(before[c]['eligibleSamples'])]
    total = compare(before, after, eligible)
    if (total['v17_matched_samples'] != frozen['v17_matched_samples'] or
            {c for c in eligible if before[c]['status'] == PARTIAL} != ledger.keys() or
            any(before[c]['evidenceSamples'] != r['v17_good'] or before[c]['eligibleSamples'] != r['eligible']
                for c, r in ledger.items())):
        raise ValueError('Baseline does not reproduce the V17 ledger')
    external = [c for c, r in ledger.items() if r['area'] == 'external']
    boundary = [c for c, r in ledger.items() if r['area'] == 'sampling']
    excluded = set(external + boundary)
    if excluded != {'F11','L11','F12','G12','G13','B03'}:
        raise ValueError('Unexpected review exclusions')
    scope = [c for c in eligible if c not in excluded]
    mixed = [c for c in scope if ledger.get(c, {}).get('area') == 'mixed']
    remaining = [c for c in scope if after[c]['status'] == PARTIAL]
    rows = []
    for c, r in after.items():
        old = before[c]
        rows.append(dict(cell=c, review=ledger.get(c, {}).get('area', 'eligible' if c in eligible else 'ineligible'),
                         eligible=int(r['eligibleSamples']), v17_good=int(old['evidenceSamples']),
                         v18_good=int(r['evidenceSamples']), delta=int(r['evidenceSamples'])-int(old['evidenceSamples']),
                         v17_status=old['status'], v18_status=r['status']))
    result = dict(official_cells=len(after), threshold=.70, **total,
                  v17_status=base['cellStatus'], v18_status=stats['cellStatus'],
                  excluded_external=external, excluded_boundary=boundary, mixed_in_scope=mixed,
                  review_scope=compare(before, after, scope),
                  v17_remaining_in_scope=[c for c in scope if c in ledger],
                  remaining_cells=remaining, remaining_internal=[c for c in remaining if c not in mixed],
                  resolved=[c for c in scope if c in ledger and c not in remaining],
                  newly_partial=[c for c in remaining if c not in ledger],
                  changed_samples={r['cell']: r['delta'] for r in rows if r['delta']},
                  dtar={tier: dtar(tier) for tier in ('lite', 'full')},
                  meshes=stats['presentCommonMeshesSubmitted'],
                  source_pdf_sha256=stats['sourcePdfSha256'], source_mask_sha256=stats['sourceMaskSha256'],
                  pixel_readback_sha256={key: hashlib.sha256(Path(f'{v18}-{key}.png').read_bytes()).hexdigest()
                                         for key in ('raw','mask','infra','land')},
                  method='Desktop present-day triangle overlap. Global totals retain the full reference. Review excludes six cells in both versions. Occlusion affects projected overlap, not necessarily access or physical completeness.')
    with (EVIDENCE/'V18-grid.csv').open('w', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    (EVIDENCE/'V18-grid-summary.json').write_text(json.dumps(result, indent=2)+'\n')
    print(total, result['review_scope'], result['resolved'])


if __name__ == '__main__':
    main(*sys.argv[1:])
