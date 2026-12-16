"""Check a frozen public HTML/source pair against exact offline browser receipts."""
from pathlib import Path, PurePosixPath
import argparse
import hashlib
import json
import re
import sys
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument('html', type=Path)
parser.add_argument('source', type=Path)
parser.add_argument('receipts', type=Path)
parser.add_argument('--required-stops', default='arena-roof,d108,yum-yum,dk2,dk6,sc-tutorial,garden-stairs')
args = parser.parse_args()
sha = lambda raw: hashlib.sha256(raw).hexdigest()
raw = args.html.read_bytes()
assert raw.startswith(b'<!doctype html>'), 'not the packed offline project'
assert b'window.__campus' not in raw, 'QA hooks must never be exported'
assert not re.search(rb'<script\s[^>]*\bsrc\s*=', raw, re.I), 'runtime script not packed'
assert b'G</kbd> Map' in raw and b'T</kbd> Switch era' in raw and b'id="shift"' in raw
expected = set(args.required_stops.split(','))
reports = {}
for name in ('pc','phone'):
    report = json.loads((args.receipts / (name+'.json')).read_text())
    assert report['sha256'] == sha(raw), (name,'not the exact HTML under review')
    assert bool(report['touch']) == (name=='phone')
    assert report['playable'] and report['eraSwitched'] and report['exactMapReturn']
    assert not report['errors'] and not report['http']
    assert expected.issubset(report['arrivals']), (name, 'missing expected stop')
    reports[name] = {'browser':report['browser'],'size':[report['width'],report['height']],
                     'touch':report['touch'],'arrivals':len(report['arrivals'])}
with zipfile.ZipFile(args.source) as z:
    i = z.infolist()
    assert len(i)==len({x.filename for x in i}), 'ZIP has duplicate paths'
    files={x.filename for x in i if not x.is_dir()}
    assert all(not PurePosixPath(x).is_absolute() and '..' not in PurePosixPath(x).parts for x in files)
    assert 'game/package-lock.json' in files and 'game/src/main.mjs' in files
    assert all(not any(part in ('node_modules','.git','.codex') for part in PurePosixPath(x).parts) for x in files)
    sums = {}
    for row in z.read('SHA256SUMS').decode().splitlines():
        h, p = row.split('  ',1)
        assert re.fullmatch('[0-9a-f]{64}',h) and p not in sums
        sums[p]=h
    assert set(sums)==files-{'SHA256SUMS'}
    for p,h in sums.items():
        assert sha(z.read(p))==h,p
    tests = [z.read(p).decode(errors='replace') for p in files if p.startswith('verification/') and 'suite.log' in p]
    assert tests and any(re.search(r'ℹ fail 0\b', log) for log in tests), 'source test success record absent'
size = args.html.stat().st_size
result = {'html':args.html.name,'sha256':sha(raw),'bytes':size,
          'mobileAttachmentBudget5MiB':size<5242880,
          'source':args.source.name,'sourceSha256':sha(args.source.read_bytes()),
          'sourceManifestFiles':len(sums),'browserReceipts':reports,
          'scope':'exact offline Chromium checks; touch emulation, not physical-device or real-world site validation'}
json.dump(result,sys.stdout,ensure_ascii=False,indent=2)
print()
