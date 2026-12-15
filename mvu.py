import re,pathlib
s=pathlib.Path('extras/mvu.js').read_text()
s=re.sub(r'https://testingcf.jsdelivr.net/npm/([^\x27"]+?)/\+esm',lambda m:re.sub(r'@\d+\.\d+\.\d+','',m[1]),s)
pathlib.Path('build/mvu/entry.js').write_text(s)
