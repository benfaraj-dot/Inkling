#!/usr/bin/env python3
"""3D Blurbo helper. The game turns every 2D figure in blurbo.json into 3D by itself; poses written for the rig live in blurbo3d.json.

  python3 tools/blurbo3d.py check                 validate blurbo3d.json (poses, triggers, dances)
  python3 tools/blurbo3d.py render out.png [ids]  the real game's 3D stage, enlarged: all 3D poses, or the comma separated ids
                                                  (a 3D pose id, or any id or part of an id from blurbo.json, like render in blurbo.py)
  python3 tools/blurbo3d.py smoke out.png         every 2D figure and every 3D pose through the real game page, at game size;
                                                  fails if any figure breaks or loses its head, body or gloves

Pose fields (angles in radians [pitch, yaw, roll]): name, added, motion, body {x,y,z,rx,ry,rz,sx,sy}, torso, hips [x,y,z], feet [[x,lift,z],[x,lift,z]],
head, L and R {to:[x,y,z], via:[x,y,z], hand: fist|open|point, aim:[x,y,z]}, face (markup in head coordinates), cam [turn, height, distance],
extras [{svg, box:[x,y,w,h], at:[x,y,z], rot, s, thick, ring:[radius,height,phase,speed]}]. L is the glove on the left of the screen.
"""
import json, os, re, sys, base64, threading, http.server, functools, socketserver
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import blurbo
ROOT = blurbo.ROOT; PATH = os.path.join(ROOT, 'blurbo3d.json')

def check():
    d = json.load(open(PATH, encoding='utf-8')); b = blurbo.load(); errs = []; P = d.get('poses', {})
    ids = set(re.findall(r'\sid="([^"]+)"', b['defs']))
    num = lambda v, n: isinstance(v, list) and len(v) == n and all(isinstance(x, (int, float)) for x in v)
    for k, p in P.items():
        e = lambda m: errs.append('pose %s: %s' % (k, m))
        for f in ('torso', 'head', 'hips', 'cam'):
            if f in p and not num(p[f], 3): e('%s must be 3 numbers' % f)
        if p.get('motion', 'none') not in blurbo.MOTIONS: e('unknown motion')
        if 'feet' in p and not (len(p['feet']) == 2 and all(num(x, 3) for x in p['feet'])): e('feet must be two [x, lift, z]')
        for s in 'LR':
            a = p.get(s) or {}
            if not (num(a.get('to'), 3) and num(a.get('via'), 3)): e('%s needs to and via' % s)
            if a.get('hand', 'fist') not in ('fist', 'open', 'point'): e('%s hand must be fist, open or point' % s)
        if not p.get('face'): e('no face')
        for m in [p.get('face', '')] + [x.get('svg', '') for x in p.get('extras', [])]:
            for h in re.findall(r'href="#([^"]+)"', m):
                if h not in ids: e('missing #%s' % h)
            if re.search(r'<script|<image|\son[a-z]+=|href="(?!#)', m): e('forbidden markup')
    for t, L in d.get('emotes', {}).items():
        if t not in blurbo.TRIGGERS: errs.append('unknown trigger ' + t)
        errs += ['emotes.%s: no pose %s' % (t, x) for x in L if x not in P]
    for x in d.get('dances', []):
        if not 2 <= len(x['steps']) <= 10: errs.append('dance %s: 2 to 10 steps' % x['id'])
        errs += ['dance %s: no pose %s' % (x['id'], s['pose']) for s in x['steps'] if s['pose'] not in P]
        errs += ['dance %s: ms 200 to 3000' % x['id'] for s in x['steps'] if not 200 <= s['ms'] <= 3000]
    return errs

def shoot(png, items, zoom, size):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    socketserver.ThreadingTCPServer.daemon_threads = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    from playwright.sync_api import sync_playwright
    bad, out = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = br.new_page(viewport={'width': 420, 'height': 500}, device_scale_factor=zoom); pg.on('pageerror', lambda e: bad.append('page error: %s' % e))
        pg.goto('http://127.0.0.1:%d/index.html' % srv.server_address[1]); pg.wait_for_function('window.B3&&B3.on', timeout=60000); pg.evaluate('B3.force=true')
        pg.evaluate('()=>{let i=setTimeout(()=>{});while(i--)clearTimeout(i)}')      # stop the game's own dancing
        for n, f, g in items:
            try:
                r = pg.evaluate('f=>B3.test(f)', f)
                if g is not None and (r['gloves'] < min(g, 2) or not r['head'] or not r['torso']): bad.append('%s lost a part: %s' % (n, r))
                pg.evaluate('f=>B3.pose(f)', f); u = pg.evaluate('()=>new Promise(k=>requestAnimationFrame(()=>requestAnimationFrame(()=>k(1))))')
                out.append((n, base64.b64encode(pg.screenshot(clip=box(pg))).decode()))
            except Exception as e: bad.append('%s: %s' % (n, str(e)[:200]))
        pg2 = br.new_page(viewport={'width': 1500, 'height': 400}); pg2.set_content('<body style="margin:0">' + ''.join('<div style="display:inline-block;margin:2px;text-align:center;font:10px sans-serif"><img src="data:image/png;base64,%s" style="height:%dpx"><br>%s</div>' % (s, size, n) for n, s in out)); pg2.screenshot(path=png, full_page=True); br.close()
    srv.shutdown(); return bad, len(out)

def box(pg):
    r = pg.evaluate('()=>{const r=document.querySelector("#bl").getBoundingClientRect();return [r.x,r.y,r.width,r.height]}'); return {'x': r[0] - 62, 'y': r[1] - 30, 'width': r[2] + 82, 'height': r[3] + 42}

if __name__ == '__main__':
    a = sys.argv[1:] or ['check']; e = check()
    if e: print('\n'.join(e)); sys.exit(1)
    if a[0] == 'check': print('blurbo3d.json OK'); sys.exit()
    P = json.load(open(PATH, encoding='utf-8'))['poses']; b = blurbo.load(); poses = [(k, {'pose': k}, None) for k in P]
    skip = {c['id'] for key in ('falls', 'rises') for c in b.get(key, [])} | {'correct-pear'}
    figs = [(n, {'svg': s, 'motion': m}, None if n.split('#')[0].split(':')[-1] in skip else s.count('href="#gl"')) for n, s, m in blurbo.figures(b)]
    if a[0] == 'render':
        w = a[2].split(',') if len(a) > 2 else None; items = poses if not w else [x for x in poses if x[0] in w] + [x for x in figs if any(q in x[0] for q in w)]; bad, n = shoot(a[1], items, 3, 300)
    else: bad, n = shoot(a[1], poses + figs, 1.5, 150)
    print('3D %s: %d figures, %d problems -> %s' % (a[0], n, len(bad), a[1])); print('\n'.join(bad)); sys.exit(1 if bad else 0)
